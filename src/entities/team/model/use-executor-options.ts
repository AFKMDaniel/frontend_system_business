import { useMemo } from 'react'

import { teamApi } from '@/entities/team/api/team'
import { selectAllMembers } from '@/entities/team/lib/member-adapter'

export type ExecutorOption = {
  value: string
  label: string
  userId?: number
}

export function useExecutorOptions(teamId: number | null) {
  const { members } = teamApi.useGetTeamMembersQuery(
    { teamId: teamId ?? 0 },
    {
      skip: teamId == null,
      selectFromResult: ({ currentData }) => ({
        members: currentData ? selectAllMembers(currentData) : undefined,
      }),
    },
  )

  return useMemo<ExecutorOption[]>(
    () => (members ?? []).map(({ user }) => ({
      value: String(user.id),
      label: user.email,
      userId: user.id,
    })),
    [members],
  )
}
