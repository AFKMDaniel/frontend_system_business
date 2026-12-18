import type { TaskSchema } from '@/entities/task'
import { formatDate, useTranslation } from '@/shared/i18n'
import { Rating } from '@/shared/ui/rating'

import { DetailRow } from './detail-row'
import { TaskAssigneeSelect } from './task-assignee-select'
import { TaskDeadlinePicker } from './task-deadline-picker'
import { TaskStageSelect } from './task-stage-select'

export function TaskDetailsPanel({ task }: { task: TaskSchema }) {
  const { t } = useTranslation()

  return (
    <aside className="bg-card flex flex-col border px-4 pb-2">
      <h2 className="bg-panel -mx-4 border-b px-4 py-4 text-base font-semibold lg:leading-9">
        {t('task.details.title')}
      </h2>

      <DetailRow label={t('task.details.stage')}>
        <TaskStageSelect task={task} />
      </DetailRow>

      <DetailRow label={t('task.details.assignee')}>
        <TaskAssigneeSelect task={task} />
      </DetailRow>

      <DetailRow label={t('task.details.deadline')}>
        <TaskDeadlinePicker task={task} />
      </DetailRow>

      {task.close_date && (
        <DetailRow label={t('task.details.closed')}>
          <span className="text-xs">{formatDate(new Date(task.close_date), 'd MMM yyyy')}</span>
        </DetailRow>
      )}

      <DetailRow label={t('task.details.grade')}>
        {task.grade != null ? (
          <Rating rate={task.grade} />
        ) : (
          <span className="text-muted-foreground text-xs">—</span>
        )}
      </DetailRow>
    </aside>
  )
}
