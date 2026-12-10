import { Loader2 } from 'lucide-react'

import { selectTasksByStage, taskApi } from '@/entities/task'
import type { TaskListParams } from '@/entities/task'
import { useStageData } from '@/entities/stage'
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
  const { stages, transitions, isLoading, isError } = useStageData(teamId)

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

  if (isTasksLoading || isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center py-16">
        <Loader2 className="text-muted-foreground size-6 animate-spin" />
      </div>
    )
  }
  if (isTasksError || isError || !stages || !transitions) {
    return <p className="text-destructive text-sm">{t('task.board.loadError')}</p>
  }

  return (
    <TaskStageDndProvider>
      <ScrollArea
        type="always"
        className="mx-auto min-h-0 w-full flex-1 [&>[data-slot=scroll-area-scrollbar][data-orientation=vertical]]:hidden [&>[data-slot=scroll-area-viewport]>div]:flex! [&>[data-slot=scroll-area-viewport]>div]:h-full"
      >
        <div className="divide-border flex w-max items-stretch divide-x divide-dashed">
          {stages.map((stage) => {
            const tasks = tasksByStage?.[stage.id] ?? []
            return (
              <DropStageColumn key={stage.id} stage={stage} count={tasks.length}>
                {tasks.map((task) => (
                  <DraggableTaskCard key={task.id} task={task} />
                ))}
              </DropStageColumn>
            )
          })}
        </div>
      </ScrollArea>
    </TaskStageDndProvider>
  )
}
