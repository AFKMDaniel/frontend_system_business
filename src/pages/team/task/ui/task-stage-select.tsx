import { ChevronDown } from 'lucide-react'
import { toast } from 'sonner'

import type { StageSchema } from '@/entities/stage'
import { taskApi } from '@/entities/task'
import type { TaskSchema } from '@/entities/task'
import { useTranslation } from '@/shared/i18n'
import { useAppDispatch } from '@/shared/lib/hooks'
import { openDialog } from '@/shared/model'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'

import { useAllowedStages } from '../model/use-allowed-stages'

export function TaskStageSelect({ task }: { task: TaskSchema }) {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const [updateTaskStage] = taskApi.useUpdateTaskStageMutation()
  const allowedStages = useAllowedStages(task.team_id, task.stage.id, task.executor_user_id)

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
    return <Badge variant="secondary">{task.stage.name}</Badge>
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="xs" className="gap-1">
          <Badge variant="secondary">{task.stage.name}</Badge>
          <ChevronDown className="text-muted-foreground size-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {allowedStages.map((stage) => (
          <DropdownMenuItem key={stage.id} onClick={() => void handleStageChange(stage)}>
            {stage.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
