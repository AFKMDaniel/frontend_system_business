import type { ReactNode } from 'react'
import { CalendarDays } from 'lucide-react'
import { generatePath, Link } from 'react-router-dom'

import { STAGE_ACCENT } from '@/entities/stage/@x/task'
import { cn } from '@/shared/lib/utils'
import { formatDate, useTranslation } from '@/shared/i18n'
import { ROUTES } from '@/shared/config'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { Rating } from '@/shared/ui/rating'

import type { TaskSchema } from '../model/task'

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
        'focus-within:ring-ring gap-2 border-l-2 transition-shadow hover:shadow-sm',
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
            className="line-clamp-2 font-semibold break-words underline-offset-2 hover:underline focus-visible:underline"
          >
            {task.title}
          </Link>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-foreground/80 flex min-w-0 items-center gap-1.5 text-xs">
            <CalendarDays className="text-muted-foreground size-3.5 shrink-0" />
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
