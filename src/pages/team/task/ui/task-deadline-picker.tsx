import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { toast } from 'sonner'

import { taskApi } from '@/entities/task'
import type { TaskSchema } from '@/entities/task'
import { usePrivileged } from '@/entities/user'
import { formatDate, useTranslation } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { Calendar } from '@/shared/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover'

export function TaskDeadlinePicker({ task }: { task: TaskSchema }) {
  const { t } = useTranslation()
  const isPrivileged = usePrivileged(task.team_id)
  const [updateTask] = taskApi.useUpdateTaskMutation()
  const [isOpen, setIsOpen] = useState(false)

  const deadlineDate = task.deadline ? new Date(task.deadline) : undefined

  const handleDeadlineChange = async (date: Date | undefined) => {
    setIsOpen(false)

    try {
      await updateTask({
        teamId: task.team_id,
        taskId: task.id,
        body: { deadline: date ? date.toISOString() : null },
      }).unwrap()
    } catch {
      toast.error(t('task.details.changeDeadlineError'))
    }
  }

  if (!isPrivileged || !deadlineDate) {
    return deadlineDate ? (
      <span className="text-xs">{formatDate(deadlineDate, 'd MMM yyyy')}</span>
    ) : (
      <span className="text-muted-foreground text-xs">—</span>
    )
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="xs" className="gap-1">
          <CalendarDays className="text-muted-foreground size-3.5" />
          {formatDate(deadlineDate, 'd MMM yyyy')}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-auto p-0">
        <Calendar
          mode="single"
          selected={deadlineDate}
          defaultMonth={deadlineDate}
          onSelect={(date) => void handleDeadlineChange(date)}
        />
      </PopoverContent>
    </Popover>
  )
}
