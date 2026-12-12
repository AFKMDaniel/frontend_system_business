import { createEntityAdapter, createSelector } from '@reduxjs/toolkit'
import { shallowEqual } from 'react-redux'

import type { StageSchema, StageType } from '@/entities/stage/model/stage'

export const stageAdapter = createEntityAdapter<StageSchema>({
  sortComparer: (a, b) => a.position - b.position,
})

export const EMPTY_STAGE_STATE = stageAdapter.getInitialState()

export const {
  selectAll: selectAllStages,
  selectById: selectStageById,
  selectIds: selectStageIds,
} = stageAdapter.getSelectors()

export const selectStageTypes = createSelector(
  [selectAllStages],
  (stages): Record<number, StageType> =>
    Object.fromEntries(stages.map(({ id, type }) => [id, type])),
  { memoizeOptions: { resultEqualityCheck: shallowEqual } },
)
