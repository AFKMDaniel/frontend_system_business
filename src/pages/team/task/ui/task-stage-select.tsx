import { useMemo } from 'react'
import { toast } from 'sonner'

import { STAGE_ACCENT, StageCombobox, toStageOption } from '@/entities/stage'
import type { StageSchema } from '@/entities/stage'
import { taskApi } from '@/entities/task'
import type { TaskSchema } from '@/entities/task'
import { useTranslation } from '@/shared/i18n'
import { useAppDispatch } from '@/shared/lib/hooks'
import { cn } from '@/shared/lib/utils'
import { openDialog } from '@/shared/model'
import { Badge } from '@/shared/ui/badge'

import { useAllowedStages } from '@/pages/team/task/model/use-allowed-stages'

export function TaskStageSelect({ task }: { task: TaskSchema }) {
  const { t } = useTranslation()

  const dispatch = useAppDispatch()

  const [updateTaskStage] = taskApi.useUpdateTaskStageMutation()

  const allowedStages = useAllowedStages(task.team_id, task.stage.id, task.executor_user_id)

  const options = useMemo(() => allowedStages.map(toStageOption), [allowedStages])

  const handleStageChange = async (stage: StageSchema) => {
    if (stage.type === 'END') {
      dispatch(
        openDialog({
          id: 'grade-task',
          props: { teamId: task.team_id, taskId: task.id, stageId: stage.id },
        }),
      )
      return
    }

    try {
      await updateTaskStage({
        teamId: task.team_id,
        taskId: task.id,
        body: { stage_id: stage.id },
        stage,
      }).unwrap()
    } catch {
      toast.error(t('task.details.changeStageError'))
    }
  }

  if (allowedStages.length === 0) {
    return (
      <Badge
        variant="outline"
        className={cn('bg-card border-l-2 px-2.5 py-2 shadow-xs', STAGE_ACCENT[task.stage.type])}
      >
        <span className="min-w-0 wrap-break-word">{task.stage.name}</span>
      </Badge>
    )
  }

  return (
    <StageCombobox
      label={t('task.details.stage')}
      className="w-50 min-w-0 shrink"
      items={options}
      value={toStageOption(task.stage)}
      onValueChange={(option) => {
        if (option) void handleStageChange(option.stage)
      }}
    />
  )
}
