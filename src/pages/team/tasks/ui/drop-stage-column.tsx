import { useMemo, type ReactNode } from 'react'
import { useDroppable, useDragOperation } from '@dnd-kit/react'

import { getAllowedStageIds, useStageData } from '@/entities/stage'
import type { StageSchema } from '@/entities/stage'
import { usePrivileged, userApi } from '@/entities/user'
import { useTeamId } from '@/shared/lib/use-team-id'
import { useTranslation } from '@/shared/i18n'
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
  const { t } = useTranslation()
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
        'bg-muted/50 flex min-h-0 w-64 shrink-0 grow flex-col gap-3 overflow-hidden border p-3 transition-colors sm:w-68',
        isDropTarget && 'border-primary bg-primary/10',
        isDisabled && 'opacity-40',
      )}
    >
      <header className="flex items-center justify-between gap-2">
        <h2 className="min-w-0 text-sm font-semibold break-words">{stage.name}</h2>
        <Badge variant="secondary">{count}</Badge>
      </header>
      <ScrollArea
        type="auto"
        className="min-h-0 flex-1 [&:has(>[data-slot=scroll-area-scrollbar][data-orientation=vertical])_[data-slot=stage-column-content]]:pr-4"
      >
        <div data-slot="stage-column-content" className="flex flex-col gap-2.5 p-px">
          {children}
          {count === 0 && (
            <p className="text-muted-foreground border border-dashed px-3 py-5 text-center text-xs">
              {t('task.board.emptyColumn')}
            </p>
          )}
        </div>
      </ScrollArea>
    </section>
  )
}
