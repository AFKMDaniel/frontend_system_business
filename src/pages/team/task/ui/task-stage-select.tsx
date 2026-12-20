import { useMemo, useState } from 'react'

import { STAGE_ACCENT, StageCombobox, toStageOption } from '@/entities/stage'
import type { StageSchema } from '@/entities/stage'
import type { TaskSchema } from '@/entities/task'
import { useTaskStageTransition } from '@/features/task/change-stage'
import { useTranslation } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'

import { useAllowedStages } from '@/pages/team/task/model/use-allowed-stages'

export function TaskStageSelect({ task }: { task: TaskSchema }) {
  const { t } = useTranslation()

  const changeStage = useTaskStageTransition()

  const allowedStages = useAllowedStages(task.team_id, task.stage.id, task.executor_user_id)

  const [closingStages, setClosingStages] = useState<StageSchema[] | null>(null)

  const visibleStages = useMemo(
    () =>
      closingStages ?? [task.stage, ...allowedStages.filter((stage) => stage.id !== task.stage.id)],
    [closingStages, task.stage, allowedStages],
  )
  const options = useMemo(() => visibleStages.map(toStageOption), [visibleStages])

  if (options.length === 1) {
    return (
      <Badge
        variant="outline"
        className={cn('bg-card border-l-2 px-2.5 py-2', STAGE_ACCENT[task.stage.type])}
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
      onOpenChange={(open) => {
        if (open) setClosingStages(null)
      }}
      onOpenChangeComplete={(open) => {
        if (!open) setClosingStages(null)
      }}
      onValueChange={(option) => {
        if (!option || option.stage.id === task.stage.id) return

        setClosingStages(visibleStages)
        void changeStage(task.team_id, task.id, option.stage)
      }}
    />
  )
}
