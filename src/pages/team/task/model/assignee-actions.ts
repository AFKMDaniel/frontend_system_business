import type { StageType } from '@/entities/stage'

type AssigneeActionParams = {
  stageType: StageType
  isPrivileged: boolean
  executorUserId: number | null
  currentUserId: number | null
}

export type AssigneeActions = {
  canEdit: boolean
  canUnassign: boolean
  canClaim: boolean
  canRelease: boolean
}

/**
 * Mirrors the backend rules in `TaskService.update_task_executor`:
 * - closed (END) tasks cannot have an executor;
 * - managers/admins may assign or replace the executor in OPEN and MIDDLE,
 *   but may remove it only in OPEN;
 * - employees may claim an unassigned OPEN task and release themselves
 *   while the task is still OPEN.
 */
export function getAssigneeActions({
  stageType,
  isPrivileged,
  executorUserId,
  currentUserId,
}: AssigneeActionParams): AssigneeActions {
  const isOpenStage = stageType === 'OPEN'
  const isExecutorMe = executorUserId != null && executorUserId === currentUserId

  return {
    canEdit: isPrivileged && stageType !== 'END',
    canUnassign: isPrivileged && isOpenStage && executorUserId != null,
    canClaim: !isPrivileged && isOpenStage && executorUserId == null && currentUserId != null,
    canRelease: !isPrivileged && isOpenStage && isExecutorMe,
  }
}
