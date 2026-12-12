import { createSelector } from '@reduxjs/toolkit'
import { shallowEqual } from 'react-redux'

import type { StageTransition, StageTransitionsSchema } from '@/entities/stage/model/stage'

const EMPTY_TRANSITIONS: StageTransition[] = []

export const makeSelectOutgoingStageTransitions = () =>
  createSelector(
    [
      (data: StageTransitionsSchema | undefined) => data?.transitions ?? EMPTY_TRANSITIONS,
      (_data: StageTransitionsSchema | undefined, stageId: number) => stageId,
    ],
    (transitions, stageId) => transitions.filter((edge) => edge.from_stage_id === stageId),
    { memoizeOptions: { resultEqualityCheck: shallowEqual } },
  )

export const makeSelectIncomingStageTransitions = () =>
  createSelector(
    [
      (data: StageTransitionsSchema | undefined) => data?.transitions ?? EMPTY_TRANSITIONS,
      (_data: StageTransitionsSchema | undefined, stageId: number) => stageId,
    ],
    (transitions, stageId) => transitions.filter((edge) => edge.to_stage_id === stageId),
    { memoizeOptions: { resultEqualityCheck: shallowEqual } },
  )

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
    .filter(
      (transition) =>
        transition.from_stage_id === currentStageId &&
        (access.isPrivileged || !transition.requires_privilege),
    )
    .map((transition) => transition.to_stage_id)
}
