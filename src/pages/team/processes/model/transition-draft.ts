import { createSelector } from '@reduxjs/toolkit'
import { shallowEqual } from 'react-redux'

import type { StageTransition, StageTransitionsSchema } from '@/entities/stage'

export type TransitionDraft = {
  snapshot: StageTransition[]
  transitions: StageTransition[]
}

export type TransitionsByDestination = Readonly<Partial<Record<number, StageTransition>>>

export const makeSelectTransitionsByDestination = () =>
  createSelector(
    [(transitions: StageTransition[]) => transitions],
    (transitions): TransitionsByDestination =>
      Object.fromEntries(transitions.map((transition) => [transition.to_stage_id, transition])),
    { memoizeOptions: { resultEqualityCheck: shallowEqual } },
  )

export const makeSelectEditorOutgoingTransitions = () =>
  createSelector(
    [
      (transitions: StageTransition[]) => transitions,
      (_transitions: StageTransition[], stageId: number | undefined) => stageId,
    ],
    (transitions, stageId) =>
      transitions.filter((transition) => transition.from_stage_id === stageId),
    { memoizeOptions: { resultEqualityCheck: shallowEqual } },
  )

export const makeSelectSavedTransitionCounts = () =>
  createSelector(
    [(data: StageTransitionsSchema | undefined) => data?.transitions],
    (transitions) => {
      const counts: Record<number, number> = {}
      for (const transition of transitions ?? []) {
        counts[transition.from_stage_id] = (counts[transition.from_stage_id] ?? 0) + 1
      }
      return counts
    },
    { memoizeOptions: { resultEqualityCheck: shallowEqual } },
  )

export function sameTransitions(
  left: readonly StageTransition[],
  right: readonly StageTransition[],
): boolean {
  if (left.length !== right.length) return false

  const permissions = new Map(
    left.map((transition) => [
      `${transition.from_stage_id}:${transition.to_stage_id}`,
      transition.requires_privilege,
    ]),
  )

  return right.every(
    (transition) =>
      permissions.get(`${transition.from_stage_id}:${transition.to_stage_id}`) ===
      transition.requires_privilege,
  )
}
