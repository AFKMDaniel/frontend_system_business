import { useRef, useState } from 'react'
import { toast } from 'sonner'

import { stageApi } from '@/entities/stage'
import { useTranslation } from '@/shared/i18n'
import { useAppDispatch } from '@/shared/lib/hooks'

import { sameTransitions } from '@/pages/team/processes/model/transition-draft'
import type { TransitionDraft } from '@/pages/team/processes/model/transition-draft'

type SaveResult = 'saved' | 'conflict' | 'error' | 'busy'

export function useSaveProcessTransitions(teamId: number) {
  const { t } = useTranslation()

  const dispatch = useAppDispatch()

  const [replaceTransitions] = stageApi.useReplaceStageTransitionsMutation()

  const [isSaving, setIsSaving] = useState(false)

  const pending = useRef(false)

  async function save({ snapshot, transitions }: TransitionDraft): Promise<SaveResult> {
    if (pending.current) return 'busy'

    pending.current = true
    setIsSaving(true)
    try {
      const [stages, currentTransitions] = await Promise.all([
        dispatch(
          stageApi.endpoints.getStages.initiate(teamId, {
            subscribe: false,
            forceRefetch: true,
          }),
        ).unwrap(),
        dispatch(
          stageApi.endpoints.getStageTransitions.initiate(teamId, {
            subscribe: false,
            forceRefetch: true,
          }),
        ).unwrap(),
      ])
      const haveMissingStages = transitions.some(
        (transition) =>
          !stages.entities[transition.from_stage_id] || !stages.entities[transition.to_stage_id],
      )

      if (haveMissingStages || !sameTransitions(snapshot, currentTransitions.transitions)) {
        return 'conflict'
      }

      const saved = await replaceTransitions({
        teamId,
        body: { transitions },
      }).unwrap()
      dispatch(stageApi.util.updateQueryData('getStageTransitions', teamId, () => saved))
      toast.success(t('transitionEditor.saved'))
      return 'saved'
    } catch {
      toast.error(t('transitionEditor.saveError'))
      return 'error'
    } finally {
      pending.current = false
      setIsSaving(false)
    }
  }

  return { isSaving, save }
}
