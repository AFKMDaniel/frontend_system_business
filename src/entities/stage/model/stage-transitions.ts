import type { StageTransition } from './stage'

export type StageTransitionAccess = {
  isPrivileged: boolean
  isExecutor: boolean
  hasExecutor: boolean
  isClosedStage: boolean
}

export function getAllowedStageIds(
  currentStageId: number,
  transitions: StageTransition[],
  access: StageTransitionAccess,
): number[] {
  // A task needs an executor to move, except when it is being reopened from END.
  if (!access.hasExecutor && !access.isClosedStage) {
    return []
  }

  // Executors may only move their own tasks; managers/admins may move any task.
  if (!access.isPrivileged && !access.isExecutor) {
    return []
  }

  return transitions
    .filter((transition) => transition.from_stage_id === currentStageId)
    .map((transition) => transition.to_stage_id)
}
