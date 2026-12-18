import type { DragDropManager, DragEndEvent } from '@dnd-kit/react'
import { effect } from '@dnd-kit/state'

import { EMPTY_STAGE_STATE, getAllowedStageIds, selectStageById, stageApi } from '@/entities/stage'
import type { StageTransition } from '@/entities/stage'
import { usePrivileged, userApi } from '@/entities/user'
import { useTaskStageTransition } from '@/features/task/change-stage'
import { useTeamId } from '@/shared/lib/use-team-id'

import type { TaskDragData } from './task-drag'

const EMPTY_TRANSITIONS: StageTransition[] = []

// The drag overlay stays in the browser's top layer until the drop finishes.
function waitForDrop(manager: DragDropManager) {
  return new Promise<void>((resolve) => {
    effect(function () {
      if (manager.dragOperation.status.idle) {
        this.dispose()
        resolve()
      }
    })
  })
}

export function useTaskStageDrop() {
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
  const changeStage = useTaskStageTransition()

  const handleDragEnd = (event: DragEndEvent, manager: DragDropManager) => {
    if (teamId == null || event.canceled) return

    const { source, target } = event.operation
    if (!source || !target) return

    const { task } = source.data as TaskDragData
    const targetStage = selectStageById(stages, Number(target.id))
    if (!targetStage || targetStage.id === task.stage.id) return

    const allowed = getAllowedStageIds(task.stage.id, transitions, {
      isPrivileged,
      isExecutor: task.executor_user_id === currentUserId,
      hasExecutor: task.executor_user_id != null,
      isClosedStage: selectStageById(stages, task.stage.id)?.type === 'END',
    })
    if (!allowed.includes(targetStage.id)) return

    void changeStage(teamId, task.id, targetStage, () => waitForDrop(manager))
  }

  return { handleDragEnd }
}
