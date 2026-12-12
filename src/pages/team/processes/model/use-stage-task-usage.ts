import { selectTasksByStage, taskApi } from '@/entities/task'

export function useStageTaskUsage(teamId: number, stageId: number) {
  const { taskCount, isFetching, isError } = taskApi.useGetTasksQuery(
    { teamId },
    {
      refetchOnMountOrArgChange: true,
      selectFromResult: ({ currentData, isFetching, isError }) => ({
        taskCount: currentData
          ? (selectTasksByStage(currentData)[stageId]?.length ?? 0)
          : undefined,
        isFetching,
        isError,
      }),
    },
  )

  return { taskCount, isFetching, isError }
}
