import { useDraggable } from '@dnd-kit/react'

import { getAllowedStageIds, stageApi } from '@/entities/stage'
import { TaskCard } from '@/entities/task'
import type { TaskSchema } from '@/entities/task'
import { ExecutorInfo } from '@/entities/team'
import { usePrivileged, userApi } from '@/entities/user'
import { useTeamId } from '@/shared/lib/use-team-id'
import { cn } from '@/shared/lib/utils'

type DraggableTaskCardProps = {
  task: TaskSchema
}

export function DraggableTaskCard({ task }: DraggableTaskCardProps) {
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

  const { ref, isDragging } = useDraggable({
    id: task.id,
    data: { taskId: task.id, stageId: task.stage.id, executorUserId: task.executor_user_id },
    disabled: !isMovable,
  })

  return (
    <div ref={ref} className={cn(isMovable && 'cursor-grab', isDragging && 'opacity-60')}>
      <TaskCard task={task} executor={<ExecutorInfo email={task.executor?.email ?? null} />} />
    </div>
  )
}
