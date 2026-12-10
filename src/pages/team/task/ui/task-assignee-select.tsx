import { ChevronDown } from 'lucide-react'
import { toast } from 'sonner'

import { ExecutorInfo, selectAllMembers, teamApi } from '@/entities/team'
import { taskApi } from '@/entities/task'
import type { TaskSchema } from '@/entities/task'
import { usePrivileged, userApi } from '@/entities/user'
import { useTranslation } from '@/shared/i18n'
import { Avatar, AvatarFallback } from '@/shared/ui/avatar'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'

import { getAssigneeActions } from '../model/assignee-actions'

export function TaskAssigneeSelect({ task }: { task: TaskSchema }) {
  const { t } = useTranslation()
  const { data: currentUser } = userApi.useGetUserMeQuery()
  const isPrivileged = usePrivileged(task.team_id)
  const [updateTaskExecutor] = taskApi.useUpdateTaskExecutorMutation()
  const { data: membersData } = teamApi.useGetTeamMembersQuery(
    { teamId: task.team_id },
    {
      selectFromResult: ({ data }) => ({
        data: data ? selectAllMembers(data) : undefined,
      }),
    },
  )
  const members = membersData ?? []
  const executorEmail = task.executor?.email ?? null

  const actions = getAssigneeActions({
    stageType: task.stage.type,
    isPrivileged,
    executorUserId: task.executor_user_id,
    currentUserId: currentUser?.id ?? null,
  })

  const handleAssigneeChange = async (userId: number | null) => {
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

  const assigneeOptions = members.filter((member) => member.user.id !== task.executor_user_id)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="xs" className="gap-1">
          <ExecutorInfo email={executorEmail} />
          <ChevronDown className="text-muted-foreground size-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-64 overflow-y-auto">
        {actions.canUnassign && (
          <DropdownMenuItem onClick={() => void handleAssigneeChange(null)}>
            {t('executor.unassigned')}
          </DropdownMenuItem>
        )}
        {assigneeOptions.map((member) => (
          <DropdownMenuItem
            key={member.user.id}
            onClick={() => void handleAssigneeChange(member.user.id)}
          >
            <Avatar size="sm">
              <AvatarFallback>{member.user.email.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <span className="truncate">{member.user.email}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
