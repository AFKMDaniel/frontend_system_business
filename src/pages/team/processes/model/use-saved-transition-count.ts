import { stageApi } from '@/entities/stage'

import { makeSelectSavedTransitionCounts } from '@/pages/team/processes/model/transition-draft'

const selectCounts = makeSelectSavedTransitionCounts()

export function useSavedTransitionCount(teamId: number, stageId: number) {
  return stageApi.useGetStageTransitionsQuery(teamId, {
    refetchOnMountOrArgChange: true,
    selectFromResult: ({ currentData, isError }) => ({
      transitionCount: currentData ? (selectCounts(currentData)[stageId] ?? 0) : undefined,
      isError,
    }),
  })
}
