import { useMemo, type ReactNode } from 'react'
import { useDroppable, useDragOperation } from '@dnd-kit/react'

import { getAllowedStageIds, useStageData } from '@/entities/stage'
import type { StageSchema } from '@/entities/stage'
import { usePrivileged, userApi } from '@/entities/user'
import { useTeamId } from '@/shared/lib/use-team-id'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'

import type { TaskDragData } from '../model/task-drag'

type DropStageColumnProps = {
  stage: StageSchema
  count: number
  children: ReactNode
}

export function DropStageColumn({ stage, count, children }: DropStageColumnProps) {
  const teamId = useTeamId()
  const { transitions = [] } = useStageData(teamId)
  const { data: currentUser } = userApi.useGetUserMeQuery()
  const isPrivileged = usePrivileged(teamId ?? 0)
  const currentUserId = currentUser?.id ?? null

  const isAllowed = useMemo(
    () => (sourceData: TaskDragData) =>
      getAllowedStageIds(sourceData.stageId, transitions, {
        isPrivileged,
        isExecutor: sourceData.executorUserId === currentUserId,
        hasExecutor: sourceData.executorUserId != null,
      }).includes(stage.id),
    [transitions, isPrivileged, currentUserId, stage.id],
  )

  const { ref, isDropTarget } = useDroppable({
    id: stage.id,
    accept: (source) => isAllowed(source.data as TaskDragData),
  })

  const { source } = useDragOperation()
  const acceptsSource = source != null && isAllowed(source.data as TaskDragData)
  const isDisabled = source != null && !acceptsSource

  return (
    <section
      ref={ref}
      className={cn(
        'flex w-72 shrink-0 flex-col gap-3 p-4 transition-colors',
        isDropTarget && 'bg-muted/50',
        isDisabled && 'opacity-40',
      )}
    >
      <header className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium">{stage.name}</h2>
        <Badge variant="secondary">{count}</Badge>
      </header>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  )
}
