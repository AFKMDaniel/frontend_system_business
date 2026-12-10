import { useMemo, type ReactNode } from 'react'
import { useDroppable, useDragOperation } from '@dnd-kit/react'

import { getAllowedStageIds, useStageData } from '@/entities/stage'
import type { StageSchema } from '@/entities/stage'
import { usePrivileged, userApi } from '@/entities/user'
import { useTeamId } from '@/shared/lib/use-team-id'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { ScrollArea } from '@/shared/ui/scroll-area'

import type { TaskDragData } from '../model/task-drag'

type DropStageColumnProps = {
  stage: StageSchema
  count: number
  children: ReactNode
}

export function DropStageColumn({ stage, count, children }: DropStageColumnProps) {
  const teamId = useTeamId()
  const { stages = [], transitions = [] } = useStageData(teamId)
  const { data: currentUser } = userApi.useGetUserMeQuery()
  const isPrivileged = usePrivileged(teamId ?? 0)
  const currentUserId = currentUser?.id ?? null

  const isAllowed = useMemo(
    () => (sourceData: TaskDragData) =>
      getAllowedStageIds(sourceData.stageId, transitions, {
        isPrivileged,
        isExecutor: sourceData.executorUserId === currentUserId,
        hasExecutor: sourceData.executorUserId != null,
        isClosedStage:
          stages.find((candidate) => candidate.id === sourceData.stageId)?.type === 'END',
      }).includes(stage.id),
    [stages, transitions, isPrivileged, currentUserId, stage.id],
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
        'flex min-h-0 w-72 shrink-0 flex-col gap-3 overflow-hidden p-4 transition-colors',
        isDropTarget && 'bg-muted/50',
        isDisabled && 'opacity-40',
      )}
    >
      <header className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium">{stage.name}</h2>
        <Badge variant="secondary">{count}</Badge>
      </header>
      <ScrollArea
        type="auto"
        className="min-h-0 flex-1 [&:has(>[data-slot=scroll-area-scrollbar][data-orientation=vertical])_[data-slot=stage-column-content]]:pr-4"
      >
        <div data-slot="stage-column-content" className="flex flex-col gap-3">
          {children}
        </div>
      </ScrollArea>
    </section>
  )
}
