import { useState } from 'react'
import { toast } from 'sonner'

import {
  EMPTY_STAGE_STATE,
  selectAllStages,
  selectStageIds,
  stageAdapter,
  stageApi,
} from '@/entities/stage'
import type { ApiError } from '@/shared/api'
import { useTranslation } from '@/shared/i18n'
import { useAppDispatch } from '@/shared/lib/hooks'

import { moveStage, sameStageOrder } from '@/pages/team/processes/model/stage-order'
import type { StageOrderDraft } from '@/pages/team/processes/model/stage-order'

export function useStageOrder(teamId: number) {
  const { t } = useTranslation()

  const dispatch = useAppDispatch()

  const { stages, hasData, isLoading, refetch } = stageApi.useGetStagesQuery(teamId, {
    refetchOnMountOrArgChange: true,
    selectFromResult: ({ currentData, isFetching }) => ({
      stages: currentData ?? EMPTY_STAGE_STATE,
      hasData: Boolean(currentData),
      isLoading: !currentData && isFetching,
    }),
  })

  const [replaceOrder, { isLoading: isSaving }] = stageApi.useReplaceStageOrderMutation()

  const [draft, setDraft] = useState<StageOrderDraft | null>(null)
  const [snapshot, setSnapshot] = useState<number[]>([])
  const [hasConflict, setHasConflict] = useState(false)

  function start() {
    if (!hasData || isSaving) return
    const ids = selectStageIds(stages)
    setHasConflict(false)
    setSnapshot(ids)
    setDraft({
      entities: stages.entities,
      ids,
    })
  }

  function cancel() {
    setDraft(null)
    setSnapshot([])
    setHasConflict(false)
  }

  function move(stageId: number, position: number) {
    setDraft((current) => {
      if (!current) return null
      const ids = moveStage(current, stageId, position)
      if (ids === selectStageIds(current)) return current

      return {
        ...current,
        ids,
      }
    })
  }

  const canSave = Boolean(draft && !hasConflict && !sameStageOrder(snapshot, selectStageIds(draft)))

  async function save() {
    if (!draft || isSaving || !canSave) return

    try {
      const saved = await replaceOrder({
        teamId,
        body: { expected_stage_ids: snapshot, stage_ids: selectStageIds(draft) },
      }).unwrap()
      dispatch(
        stageApi.util.updateQueryData('getStages', teamId, (state) =>
          stageAdapter.setAll(state, saved.stages),
        ),
      )
      setDraft(null)
      setSnapshot([])
      toast.success(t('stageEditor.orderSaved'))
    } catch (failure) {
      if ((failure as ApiError).status === 409) {
        setHasConflict(true)
        toast.error(t('stageEditor.errors.orderConflict'))
        void refetch()
      } else {
        toast.error(t('stageEditor.errors.saveOrder'))
      }
    }
  }

  return {
    stages: selectAllStages(draft ?? stages),
    hasData,
    isLoading,
    refetch,
    isSorting: draft !== null,
    isSaving,
    canSave,
    hasConflict,
    start,
    cancel,
    move,
    save,
  }
}
