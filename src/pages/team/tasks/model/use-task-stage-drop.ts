import { toast } from 'sonner'

import type { DragEndEvent } from '@dnd-kit/react'

import { EMPTY_STAGE_STATE, getAllowedStageIds, selectStageById, stageApi } from '@/entities/stage'
import type { StageTransition } from '@/entities/stage'
import { taskApi } from '@/entities/task'
import { usePrivileged, userApi } from '@/entities/user'
import { type ApiError } from '@/shared/api'
import { useTranslation } from '@/shared/i18n'
import { useAppDispatch } from '@/shared/lib/hooks'
import { useTeamId } from '@/shared/lib/use-team-id'
import { openDialog } from '@/shared/model'

import type { TaskDragData } from './task-drag'

const EMPTY_TRANSITIONS: StageTransition[] = []

export function useTaskStageDrop() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const teamId = useTeamId()
  const { stages } = stageApi.useGetStagesQuery(teamId ?? 0, {
    skip: teamId == null,
    selectFromResult: ({ currentData }) => ({ stages: currentData ?? EMPTY_STAGE_STATE }),
  })
  const { transitions } = stageApi.useGetStageTransitionsQuery(teamId ?? 0, {
    skip: teamId == null,
    selectFromResult: ({ currentData }) => ({
      transitions: currentData?.transitions ?? EMPTY_TRANSITIONS,
    }),
  })
  const { currentUserId } = userApi.useGetUserMeQuery(undefined, {
    selectFromResult: ({ data }) => ({ currentUserId: data?.id ?? null }),
  })
  const isPrivileged = usePrivileged(teamId ?? 0)
  const [updateTaskStage] = taskApi.useUpdateTaskStageMutation()

  const handleDragEnd = (event: DragEndEvent) => {
    if (teamId == null || event.canceled) return

    const { source, target } = event.operation
    if (!source || !target) return

    const data = source.data as TaskDragData
    const targetStage = selectStageById(stages, Number(target.id))
    if (!targetStage || targetStage.id === data.stageId) return

    const allowed = getAllowedStageIds(data.stageId, transitions, {
      isPrivileged,
      isExecutor: data.executorUserId === currentUserId,
      hasExecutor: data.executorUserId != null,
      isClosedStage: selectStageById(stages, data.stageId)?.type === 'END',
    })
    if (!allowed.includes(targetStage.id)) return

    if (targetStage.type === 'END') {
      const patch = dispatch(
        taskApi.util.updateQueryData('getTasks', { teamId }, (draft) => {
          const task = draft.entities[data.taskId]
          if (task) task.stage = targetStage
        }),
      )
      dispatch(
        openDialog({
          id: 'grade-task',
          props: { teamId, taskId: data.taskId, stageId: targetStage.id },
          onClose: () => patch?.undo(),
        }),
      )
      return
    }

    updateTaskStage({
      teamId,
      taskId: data.taskId,
      body: { stage_id: targetStage.id },
      stage: targetStage,
    })
      .unwrap()
      .catch((error: ApiError) => {
        toast.error(error.message || t('task.board.moveStageError'))
      })
  }

  return { handleDragEnd }
}
