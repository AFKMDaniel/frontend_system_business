import { toast } from 'sonner'

import { ExecutorCombobox, ExecutorInfo, useExecutorOptions } from '@/entities/team'
import { taskApi } from '@/entities/task'
import type { TaskSchema } from '@/entities/task'
import { usePrivileged, userApi } from '@/entities/user'
import { useTranslation } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'

import { getAssigneeActions } from '@/pages/team/task/model/assignee-actions'

export function TaskAssigneeSelect({ task }: { task: TaskSchema }) {
  const { t } = useTranslation()

  const { data: currentUser } = userApi.useGetUserMeQuery()
  const isPrivileged = usePrivileged(task.team_id)
  const members = useExecutorOptions(task.team_id)

  const [updateTaskExecutor, { isLoading }] = taskApi.useUpdateTaskExecutorMutation()

  const executorId = task.executor_user_id
  const selectedMember = members.find((option) => option.userId === executorId)
  const executorEmail = selectedMember?.label ?? task.executor?.email ?? null

  const actions = getAssigneeActions({
    stageType: task.stage.type,
    isPrivileged,
    executorUserId: task.executor_user_id,
    currentUserId: currentUser?.id ?? null,
  })

  const handleAssigneeChange = async (userId: number | null) => {
    if (userId === executorId) return

    try {
      await updateTaskExecutor({
        teamId: task.team_id,
        taskId: task.id,
        body: { executor_user_id: userId },
      }).unwrap()
    } catch {
      toast.error(t('task.details.changeAssigneeError'))
    }
  }

  if (actions.canClaim || actions.canRelease) {
    return (
      <Button
        variant="ghost"
        size="xs"
        onClick={() => void handleAssigneeChange(actions.canClaim ? (currentUser?.id ?? null) : null)}
      >
        {actions.canClaim ? t('task.details.claim') : t('task.details.release')}
      </Button>
    )
  }

  if (!actions.canEdit) {
    return <ExecutorInfo email={executorEmail} />
  }

  const unassigned = { value: 'unassigned', label: t('executor.unassigned') }
  const options = actions.canUnassign || executorId == null ? [unassigned, ...members] : [...members]
  let selected = selectedMember
  if (executorId != null && !selected && executorEmail) {
    selected = { value: String(executorId), label: executorEmail, userId: executorId }
    options.unshift(selected)
  }

  return (
    <ExecutorCombobox
      className="w-50 min-w-0 shrink"
      items={options}
      currentUserId={currentUser?.id}
      value={executorId == null ? unassigned : selected ?? null}
      disabled={isLoading}
      onValueChange={(option) => {
        if (option) void handleAssigneeChange(option.userId ?? null)
      }}
    />
  )
}
