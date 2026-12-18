import { toast } from 'sonner'

import type { StageSchema } from '@/entities/stage'
import { taskApi } from '@/entities/task'
import type { UpdateTaskStageSchema } from '@/entities/task'
import { useTranslation } from '@/shared/i18n'
import { useDialogs } from '@/shared/lib/dialog'
import type { DialogResult } from '@/shared/lib/dialog'
import { useAppDispatch } from '@/shared/lib/hooks'

type TransitionFields = Omit<UpdateTaskStageSchema, 'stage_id'>
type AskDialog = ReturnType<typeof useDialogs>['askDialog']

type StageDialogRule = {
  appliesTo: (stage: StageSchema) => boolean
  collect: (askDialog: AskDialog) => Promise<DialogResult<TransitionFields>>
}

const stageDialogRules: StageDialogRule[] = [
  {
    appliesTo: (stage) => stage.type === 'END',
    collect: (askDialog) => askDialog('grade-task'),
  },
]

export function useTaskStageTransition() {
  const { t } = useTranslation()

  const dispatch = useAppDispatch()

  const { askDialog } = useDialogs()

  const [updateTaskStage] = taskApi.useUpdateTaskStageMutation()

  return async (
    teamId: number,
    taskId: number,
    stage: StageSchema,
    beforeDialog?: () => Promise<void>,
  ) => {
    const body: UpdateTaskStageSchema = { stage_id: stage.id }
    const rules = stageDialogRules.filter((rule) => rule.appliesTo(stage))
    const changeStageAt = new Date().toISOString()
    const listPatch = dispatch(
      taskApi.util.updateQueryData('getTasks', { teamId }, (draft) => {
        const task = draft.entities[taskId]
        if (task) {
          task.stage = stage
          task.change_stage_at = changeStageAt
        }
      }),
    )
    const detailsPatch = dispatch(
      taskApi.util.updateQueryData('getTaskById', { teamId, taskId }, (task) => {
        task.stage = stage
        task.change_stage_at = changeStageAt
      }),
    )
    const undoStageChange = () => {
      listPatch.undo()
      detailsPatch.undo()
    }

    try {
      if (rules.length && beforeDialog) await beforeDialog()

      for (const rule of rules) {
        const result = await rule.collect(askDialog)
        if (result.status === 'cancelled') {
          undoStageChange()
          return
        }
        Object.assign(body, result.value)
      }

      await updateTaskStage({ teamId, taskId, body }).unwrap()
    } catch {
      undoStageChange()
      toast.error(t('task.details.changeStageError'))
    }
  }
}
