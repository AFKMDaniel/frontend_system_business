import type { ReactNode } from 'react'
import { CalendarDays } from 'lucide-react'
import { generatePath, Link } from 'react-router-dom'

import type { StageType } from '@/entities/stage/@x/task'
import { cn } from '@/shared/lib/utils'
import { formatDate, useTranslation } from '@/shared/i18n'
import { ROUTES } from '@/shared/config'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { Rating } from '@/shared/ui/rating'

import type { TaskSchema } from '../model/task'

const STAGE_ACCENT: Record<StageType, string> = {
  OPEN: 'border-l-muted-foreground/40',
  MIDDLE: 'border-l-primary',
  END: 'border-l-emerald-500',
}

type TaskCardProps = {
  task: TaskSchema
  executor: ReactNode
}

export function TaskCard({ task, executor }: TaskCardProps) {
  const { t } = useTranslation()

  return (
    <Card
      size="sm"
      className={cn(
        'focus-within:ring-ring gap-2 border-l-2 shadow-xs transition-shadow hover:shadow-sm',
        STAGE_ACCENT[task.stage.type],
      )}
    >
      <CardHeader>
        <CardTitle>
          <Link
            to={generatePath(ROUTES.teamTask, {
              teamId: String(task.team_id),
              taskId: String(task.id),
            })}
            className="line-clamp-2 font-semibold break-words underline-offset-4 hover:underline focus-visible:underline"
          >
            {task.title}
          </Link>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground flex min-w-0 items-center gap-1.5 text-xs">
            <CalendarDays className="size-3.5 shrink-0" />
            <span>
              {t('task.due')} {formatDate(new Date(task.deadline), 'd MMM yyyy')}
            </span>
          </span>
          {executor}
        </div>
        {task.grade != null && <Rating rate={task.grade} className="w-22" />}
      </CardContent>
    </Card>
  )
}
