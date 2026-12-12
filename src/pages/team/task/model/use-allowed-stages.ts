import { useMemo } from 'react'
import { createSelector } from '@reduxjs/toolkit'
import type { EntityState } from '@reduxjs/toolkit'
import { shallowEqual } from 'react-redux'

import {
  getAllowedStageIds,
  makeSelectOutgoingStageTransitions,
  selectStageById,
  stageApi,
} from '@/entities/stage'
import type { StageSchema } from '@/entities/stage'
import { usePrivileged, userApi } from '@/entities/user'

export function useAllowedStages(
  teamId: number | null,
  currentStageId: number,
  executorUserId: number | null,
): StageSchema[] {
  const skip = teamId == null

  const selectOutgoingTransitions = useMemo(makeSelectOutgoingStageTransitions, [])
  const { transitions } = stageApi.useGetStageTransitionsQuery(teamId ?? 0, {
    skip,
    selectFromResult: ({ currentData }) => ({
      transitions: selectOutgoingTransitions(currentData, currentStageId),
    }),
  })
  const { currentUserId } = userApi.useGetUserMeQuery(undefined, {
    selectFromResult: ({ data }) => ({ currentUserId: data?.id }),
  })
  const isPrivileged = usePrivileged(teamId ?? 0)
  const isExecutor = executorUserId != null && executorUserId === currentUserId
  const hasExecutor = executorUserId != null

  const selectAllowedStages = useMemo(
    () =>
      createSelector(
        [(stages: EntityState<StageSchema, number> | undefined) => stages],
        (stages): StageSchema[] => {
          if (!stages) return []

          const currentStage = selectStageById(stages, currentStageId)

          const allowedStageIds = getAllowedStageIds(currentStageId, transitions, {
            isPrivileged,
            isExecutor,
            hasExecutor,
            isClosedStage: currentStage?.type === 'END',
          })

          return allowedStageIds
            .map((stageId) => selectStageById(stages, stageId))
            .filter((stage): stage is StageSchema => stage != null)
        },
        { memoizeOptions: { resultEqualityCheck: shallowEqual } },
      ),
    [currentStageId, transitions, isPrivileged, isExecutor, hasExecutor],
  )

  const { allowedStages } = stageApi.useGetStagesQuery(teamId ?? 0, {
    skip,
    selectFromResult: ({ currentData }) => ({
      allowedStages: selectAllowedStages(currentData),
    }),
  })

  return allowedStages
}
