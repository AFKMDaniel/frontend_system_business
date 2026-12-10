import { useMemo } from 'react'

import { getAllowedStageIds, stageApi } from '@/entities/stage'
import type { StageSchema } from '@/entities/stage'
import { usePrivileged, userApi } from '@/entities/user'

export function useAllowedStages(
  teamId: number | null,
  currentStageId: number,
  executorUserId: number | null,
): StageSchema[] {
  const skip = teamId == null

  const { data: stages } = stageApi.useGetStagesQuery(teamId ?? 0, { skip })
  const { data: transitions } = stageApi.useGetStageTransitionsQuery(teamId ?? 0, { skip })
  const { data: currentUser } = userApi.useGetUserMeQuery()
  const isPrivileged = usePrivileged(teamId ?? 0)
  const isExecutor = executorUserId != null && executorUserId === (currentUser?.id ?? null)
  const hasExecutor = executorUserId != null

  return useMemo(() => {
    if (!stages || !transitions) {
      return []
    }

    const currentStage = stages.stages.find((stage) => stage.id === currentStageId)

    const allowedStageIds = getAllowedStageIds(currentStageId, transitions.transitions, {
      isPrivileged,
      isExecutor,
      hasExecutor,
      isClosedStage: currentStage?.type === 'END',
    })

    return allowedStageIds
      .map((stageId) => stages.stages.find((stage) => stage.id === stageId))
      .filter((stage): stage is StageSchema => stage != null)
  }, [currentStageId, stages, transitions, isPrivileged, isExecutor, hasExecutor])
}
