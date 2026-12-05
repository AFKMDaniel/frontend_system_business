import type { StageTransition } from './stage'

export type StageTransitionAccess = {
  isPrivileged: boolean
  isExecutor: boolean
  hasExecutor: boolean
}

export function getAllowedStageIds(
  currentStageId: number,
  transitions: StageTransition[],
  access: StageTransitionAccess,
): number[] {
  if (!access.hasExecutor || (!access.isPrivileged && !access.isExecutor)) {
    return []
  }

  return transitions
    .filter((transition) => transition.from_stage_id === currentStageId)
    .map((transition) => transition.to_stage_id)
}
