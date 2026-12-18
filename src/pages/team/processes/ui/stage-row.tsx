import { useSortable } from '@dnd-kit/react/sortable'
import { GripVertical, Pencil, Trash2 } from 'lucide-react'

import { STAGE_ACCENT } from '@/entities/stage'
import type { StageSchema } from '@/entities/stage'
import { useTranslation } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'

import { useSavedTransitionCount } from '@/pages/team/processes/model/use-saved-transition-count'
import { useStageTaskUsage } from '@/pages/team/processes/model/use-stage-task-usage'

type StageRowProps = {
  teamId: number
  stage: StageSchema
  index: number
  sorting: boolean
  saving: boolean
  onEdit: (stage: StageSchema) => void
  onDelete: (stage: StageSchema) => void
}

export function StageRow({
  teamId,
  stage,
  index,
  sorting,
  saving,
  onEdit,
  onDelete,
}: StageRowProps) {
  const { t } = useTranslation()

  const {
    taskCount,
    isFetching: checkingTasks,
    isError: taskCheckFailed,
  } = useStageTaskUsage(teamId, stage.id)

  const {
    transitionCount,
    isError: transitionCheckFailed,
    refetch: refetchTransitions,
  } = useSavedTransitionCount(teamId, stage.id)

  const movable = stage.type === 'MIDDLE'
  const canMove = movable && sorting && !saving
  const editLabel = t('stageEditor.editStage', { name: stage.name })
  const deleteLabel = t('stageEditor.deleteStage', { name: stage.name })
  const deleteHint =
    (taskCount ?? 0) > 0
      ? t('stageEditor.errors.stageInUse')
      : taskCheckFailed
        ? t('stageEditor.errors.checkTasks')
        : checkingTasks || taskCount === undefined
          ? t('stageEditor.checkingTasks')
          : undefined

  const { ref, handleRef, isDragSource } = useSortable({ id: stage.id, index, disabled: !canMove })

  const deleteDisabled = saving || Boolean(deleteHint)

  return (
    <li
      ref={movable && sorting ? ref : undefined}
      className={cn('min-w-0', isDragSource && 'opacity-65')}
    >
      <Card
        ref={movable && sorting ? handleRef : undefined}
        size="sm"
        aria-label={
          sorting && movable ? t('stageEditor.moveStage', { name: stage.name }) : undefined
        }
        className={cn(
          'relative gap-2 border-l-2 transition-shadow hover:shadow-sm',
          STAGE_ACCENT[stage.type],
          canMove && 'cursor-grab touch-none select-none active:cursor-grabbing',
        )}
      >
        <CardHeader className="items-center gap-2">
          <CardTitle className="min-w-0 wrap-break-word">{stage.name}</CardTitle>
          <CardAction className="relative z-10 flex items-center gap-1">
            {sorting && movable ? (
              <span
                aria-hidden
                className={cn(
                  'inline-flex size-7 items-center justify-center',
                  !canMove && 'opacity-50',
                )}
              >
                <GripVertical className="size-4" />
              </span>
            ) : !sorting ? (
              <>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      disabled={saving}
                      aria-label={editLabel}
                      onClick={() => onEdit(stage)}
                    >
                      <Pencil aria-hidden />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{editLabel}</TooltipContent>
                </Tooltip>
                {movable && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        className={cn(
                          'aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
                          !deleteDisabled && 'hover:text-destructive',
                        )}
                        aria-disabled={deleteDisabled}
                        aria-label={deleteLabel}
                        onClick={() => {
                          if (!deleteDisabled) onDelete(stage)
                        }}
                      >
                        <Trash2 aria-hidden />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>{deleteHint ?? deleteLabel}</TooltipContent>
                  </Tooltip>
                )}
              </>
            ) : null}
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {!movable && (
              <Badge variant="outline">
                {t(stage.type === 'OPEN' ? 'stageEditor.firstStage' : 'stageEditor.lastStage')}
              </Badge>
            )}
            <span className="text-muted-foreground text-xs tabular-nums">
              {transitionCount !== undefined &&
                t('workflowEditor.transitionCount', { count: transitionCount })}
              {transitionCheckFailed && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        void refetchTransitions()
                      }}
                    >
                      {t('transitionEditor.retry')}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{t('transitionEditor.loadError')}</TooltipContent>
                </Tooltip>
              )}
            </span>
          </div>
          <span className="text-muted-foreground text-xs tabular-nums">
            {taskCount !== undefined && t('stageEditor.taskCount', { count: taskCount })}
          </span>
        </CardContent>
      </Card>
    </li>
  )
}
