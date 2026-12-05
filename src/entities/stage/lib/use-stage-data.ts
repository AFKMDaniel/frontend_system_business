import { stageApi } from '../api/stage'

export function useStageData(teamId: number | null) {
  const skip = teamId == null

  const {
    data: stagesData,
    isLoading: isStagesLoading,
    isError: isStagesError,
  } = stageApi.useGetStagesQuery(teamId ?? 0, { skip })

  const {
    data: transitionsData,
    isLoading: isTransitionsLoading,
    isError: isTransitionsError,
  } = stageApi.useGetStageTransitionsQuery(teamId ?? 0, { skip })

  return {
    stages: stagesData?.stages,
    transitions: transitionsData?.transitions,
    isLoading: isStagesLoading || isTransitionsLoading,
    isError: isStagesError || isTransitionsError,
  }
}
