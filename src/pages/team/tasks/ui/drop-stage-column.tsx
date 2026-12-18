import { useMemo, useState, type ReactNode } from 'react'
import { useDragDropMonitor, useDroppable } from '@dnd-kit/react'
import { CircleCheck, CircleDashed, CircleDot } from 'lucide-react'

import {
  EMPTY_STAGE_STATE,
  getAllowedStageIds,
  makeSelectIncomingStageTransitions,
  selectStageTypes,
  stageApi,
} from '@/entities/stage'
import type { StageSchema } from '@/entities/stage'
import { usePrivileged, userApi } from '@/entities/user'
import { useTeamId } from '@/shared/lib/use-team-id'
import { useTranslation } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { ScrollArea } from '@/shared/ui/scroll-area'

import type { TaskDragData } from '../model/task-drag'

const stageIndicators = {
  OPEN: { Icon: CircleDashed, color: 'text-muted-foreground' },
  MIDDLE: { Icon: CircleDot, color: 'text-primary' },
  END: { Icon: CircleCheck, color: 'text-success' },
}

type DropStageColumnProps = {
  stage: StageSchema
  count: number
  children: ReactNode
}

export function DropStageColumn({ stage, count, children }: DropStageColumnProps) {
  const { t } = useTranslation()
  const teamId = useTeamId()
  const selectIncomingTransitions = useMemo(makeSelectIncomingStageTransitions, [])
  const { stageTypes } = stageApi.useGetStagesQuery(teamId ?? 0, {
    skip: teamId == null,
    selectFromResult: ({ currentData }) => ({
      stageTypes: selectStageTypes(currentData ?? EMPTY_STAGE_STATE),
    }),
  })
  const { transitions } = stageApi.useGetStageTransitionsQuery(teamId ?? 0, {
    skip: teamId == null,
    selectFromResult: ({ currentData }) => ({
      transitions: selectIncomingTransitions(currentData, stage.id),
    }),
  })
  const { currentUserId } = userApi.useGetUserMeQuery(undefined, {
    selectFromResult: ({ data }) => ({ currentUserId: data?.id ?? null }),
  })
  const isPrivileged = usePrivileged(teamId ?? 0)

  const isAllowed = useMemo(
    () =>
      ({ task }: TaskDragData) =>
        getAllowedStageIds(task.stage.id, transitions, {
          isPrivileged,
          isExecutor: task.executor_user_id === currentUserId,
          hasExecutor: task.executor_user_id != null,
          isClosedStage: stageTypes[task.stage.id] === 'END',
        }).includes(stage.id),
    [stageTypes, transitions, isPrivileged, currentUserId, stage.id],
  )

  const { ref, isDropTarget } = useDroppable({
    id: stage.id,
    accept: (source) => isAllowed(source.data as TaskDragData),
  })

  const [activeDrag, setActiveDrag] = useState<TaskDragData | null>(null)

  useDragDropMonitor<TaskDragData>({
    onDragStart({ operation }) {
      setActiveDrag(operation.source?.data ?? null)
    },
    onDragEnd() {
      setActiveDrag(null)
    },
  })

  const { Icon, color } = stageIndicators[stage.type]

  return (
    <section
      ref={ref}
      className={cn(
        'bg-panel flex min-h-0 w-64 shrink-0 grow flex-col gap-3 overflow-hidden border p-3 transition-colors sm:w-68',
        activeDrag && isDropTarget && 'border-primary bg-primary/10',
        activeDrag && !isAllowed(activeDrag) && 'opacity-40',
      )}
    >
      <header className="flex items-center gap-2">
        <Icon aria-hidden="true" className={cn('size-4 shrink-0', color)} />
        <h2 className="min-w-0 flex-1 text-sm font-semibold break-words">{stage.name}</h2>
        <Badge variant="outline" className="min-w-6 px-1.5 tabular-nums">
          {count}
        </Badge>
      </header>
      <ScrollArea
        type="auto"
        className="min-h-0 flex-1 [&:has(>[data-slot=scroll-area-scrollbar][data-orientation=vertical])_[data-slot=stage-column-content]]:pr-4"
      >
        <div data-slot="stage-column-content" className="flex flex-col gap-2.5 p-px">
          {children}
          {count === 0 && (
            <p className="text-muted-foreground px-3 py-5 text-center text-xs">
              {t('task.board.emptyColumn')}
            </p>
          )}
        </div>
      </ScrollArea>
    </section>
  )
}
