import { createSelector } from '@reduxjs/toolkit'
import { shallowEqual } from 'react-redux'

import { selectAllStages, toStageOption } from '@/entities/stage'
import type { StageOption, StageSchema, StageTransition, StageType } from '@/entities/stage'

import type { TransitionsByDestination } from '@/pages/team/processes/model/transition-draft'

export type TransitionStage = Pick<StageSchema, 'id' | 'name' | 'type'>

export type TransitionStageOption = StageOption<TransitionStage>

export type ConfiguredTransition = {
  stage: TransitionStage
  requiresPrivilege: boolean
  locked: boolean
}

export type TransitionEditorControls = {
  disabled: boolean
  isSaving: boolean
  hasChanges: boolean
  hasConflict: boolean
  onUpsert: (transition: StageTransition) => void
  onRemove: (fromId: number, toId: number) => void
  onSave: () => Promise<void>
  onDiscard: () => void
}

export function requiresFinalStagePrivilege(fromType: StageType, toType: StageType): boolean {
  return fromType === 'END' || toType === 'END'
}

export const selectTransitionStageOptions = createSelector(
  [selectAllStages],
  (stages): TransitionStageOption[] =>
    stages.map(({ id, name, type }) => toStageOption({ id, name, type })),
)

export const makeSelectConfiguredTransitions = () =>
  createSelector(
    [
      (options: TransitionStageOption[]) => options,
      (_options: TransitionStageOption[], sourceType: StageType | undefined) => sourceType,
      (
        _options: TransitionStageOption[],
        _sourceType: StageType | undefined,
        outgoing: TransitionsByDestination,
      ) => outgoing,
    ],
    (options, sourceType, outgoing): ConfiguredTransition[] => {
      if (sourceType === undefined) return []
      return options.flatMap(({ stage }) => {
        const transition = outgoing[stage.id]
        return transition
          ? [
              {
                stage,
                requiresPrivilege: transition.requires_privilege,
                locked: requiresFinalStagePrivilege(sourceType, stage.type),
              },
            ]
          : []
      })
    },
  )

export const makeSelectTransitionDestinations = () =>
  createSelector(
    [
      (options: TransitionStageOption[]) => options,
      (_options: TransitionStageOption[], sourceId: number | undefined) => sourceId,
      (
        _options: TransitionStageOption[],
        _sourceId: number | undefined,
        outgoing: TransitionsByDestination,
      ) => outgoing,
    ],
    (options, sourceId, outgoing) =>
      sourceId === undefined
        ? []
        : options.filter(({ stage }) => stage.id !== sourceId && !outgoing[stage.id]),
    { memoizeOptions: { resultEqualityCheck: shallowEqual } },
  )
