import { useSortable } from '@dnd-kit/react/sortable'

import { getAllowedStageIds, stageApi } from '@/entities/stage'
import { TaskCard } from '@/entities/task'
import type { TaskSchema } from '@/entities/task'
import { ExecutorInfo } from '@/entities/team'
import { usePrivileged, userApi } from '@/entities/user'
import { useTeamId } from '@/shared/lib/use-team-id'
import { cn } from '@/shared/lib/utils'

import type { TaskDragData } from '@/pages/team/tasks/model/task-drag'

type DraggableTaskCardProps = {
  task: TaskSchema
  index: number
}

export function DraggableTaskCard({ task, index }: DraggableTaskCardProps) {
  const teamId = useTeamId()
  const { currentUserId } = userApi.useGetUserMeQuery(undefined, {
    selectFromResult: ({ data }) => ({ currentUserId: data?.id }),
  })
  const isPrivileged = usePrivileged(teamId ?? 0)

  const { isMovable } = stageApi.useGetStageTransitionsQuery(teamId ?? 0, {
    skip: teamId == null,
    selectFromResult: ({ currentData }) => ({
      isMovable: Boolean(
        currentData &&
        getAllowedStageIds(task.stage.id, currentData.transitions, {
          isPrivileged,
          isExecutor: task.executor_user_id === currentUserId,
          hasExecutor: task.executor_user_id != null,
          isClosedStage: task.stage.type === 'END',
        }).length > 0,
      ),
    }),
  })

  const { ref, isDragSource } = useSortable<TaskDragData>({
    id: `task-${task.id}`,
    index,
    group: task.stage.id,
    data: { task },
    disabled: { draggable: !isMovable },
    // Animate index changes, but only stage columns can receive a drop.
    collisionDetector: () => null,
    plugins: [],
  })

  return (
    <div ref={ref} className={cn(isMovable && 'cursor-grab', isDragSource && 'opacity-0')}>
      <TaskCard task={task} executor={<ExecutorInfo email={task.executor?.email ?? null} />} />
    </div>
  )
}
