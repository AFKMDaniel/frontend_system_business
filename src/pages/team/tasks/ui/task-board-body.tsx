import { Skeleton } from '@/shared/ui/skeleton'

import { selectTasksByStage, taskApi } from '@/entities/task'
import type { TaskListParams } from '@/entities/task'
import { selectAllStages, stageApi } from '@/entities/stage'
import { useTranslation } from '@/shared/i18n'
import { useTeamId } from '@/shared/lib/use-team-id'
import { ScrollArea } from '@/shared/ui/scroll-area'

import { DraggableTaskCard } from './draggable-task-card'
import { DropStageColumn } from './drop-stage-column'
import { TaskStageDndProvider } from './task-stage-dnd-provider'

type TaskBoardBodyProps = {
  params: TaskListParams
}

export function TaskBoardBody({ params }: TaskBoardBodyProps) {
  const { t } = useTranslation()
  const teamId = useTeamId()
  const skip = teamId == null
  const {
    stages,
    isLoading: isStagesLoading,
    isError: isStagesError,
  } = stageApi.useGetStagesQuery(teamId ?? 0, {
    skip,
    selectFromResult: ({ currentData, isLoading, isError }) => ({
      stages: currentData ? selectAllStages(currentData) : undefined,
      isLoading,
      isError,
    }),
  })
  const {
    hasTransitions,
    isLoading: isTransitionsLoading,
    isError: isTransitionsError,
  } = stageApi.useGetStageTransitionsQuery(teamId ?? 0, {
    skip,
    selectFromResult: ({ currentData, isLoading, isError }) => ({
      hasTransitions: Boolean(currentData),
      isLoading,
      isError,
    }),
  })

  const {
    data: tasksByStage,
    isLoading: isTasksLoading,
    isError: isTasksError,
  } = taskApi.useGetTasksQuery(
    { teamId: teamId ?? 0, params },
    {
      skip,
      selectFromResult: ({ data, isLoading, isError }) => ({
        data: data ? selectTasksByStage(data) : null,
        isLoading,
        isError,
      }),
    },
  )

  if (isTasksLoading || isStagesLoading || isTransitionsLoading) {
    return (
      <div className="flex min-h-0 flex-1 gap-3 overflow-hidden" aria-busy="true">
        {[1, 2, 3, 4].map((column) => (
          <div
            key={column}
            className="bg-panel flex w-64 shrink-0 grow flex-col gap-3 border p-3 sm:w-68"
          >
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ))}
      </div>
    )
  }
  if (isTasksError || isStagesError || isTransitionsError || !stages || !hasTransitions) {
    return <p className="text-destructive text-sm">{t('task.board.loadError')}</p>
  }

  return (
    <TaskStageDndProvider>
      <ScrollArea
        type="auto"
        className="mx-auto min-h-0 w-full flex-1 [&>[data-slot=scroll-area-scrollbar][data-orientation=horizontal]]:py-[3px] [&>[data-slot=scroll-area-scrollbar][data-orientation=vertical]]:hidden [&>[data-slot=scroll-area-viewport]>div]:flex! [&>[data-slot=scroll-area-viewport]>div]:h-full"
      >
        <div className="flex w-max min-w-full items-stretch gap-3 pb-3">
          {stages.map((stage) => {
            const tasks = tasksByStage?.[stage.id] ?? []
            return (
              <DropStageColumn key={stage.id} stage={stage} count={tasks.length}>
                {tasks.map((task, index) => (
                  <DraggableTaskCard key={task.id} task={task} index={index} />
                ))}
              </DropStageColumn>
            )
          })}
        </div>
      </ScrollArea>
    </TaskStageDndProvider>
  )
}
