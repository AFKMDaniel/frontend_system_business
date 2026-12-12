import { Calendar, ListTodo, Users, Workflow } from 'lucide-react'
import { Outlet, generatePath, matchPath, useLocation } from 'react-router-dom'

import { teamApi } from '@/entities/team'
import { usePrivileged } from '@/entities/user'
import { ROUTES } from '@/shared/config'
import { useTranslation } from '@/shared/i18n'
import { Layout } from '@/app/layouts/layout'
import { useTeamId } from '@/shared/lib/use-team-id'

export function TeamLayout() {
  const teamId = useTeamId()
  const { pathname } = useLocation()
  const { t } = useTranslation()
  const isPrivileged = usePrivileged(teamId ?? 0)

  const { data: team } = teamApi.useGetTeamQuery({ teamId: Number(teamId) }, { skip: !teamId })

  if (!teamId) {
    return null
  }

  const isTasksRoute = matchPath({ path: ROUTES.team, end: true }, pathname) != null
  const isProcessesRoute = matchPath({ path: ROUTES.teamProcesses, end: true }, pathname) != null

  return (
    <Layout
      title={team?.name ?? t('team.name')}
      fullWidth={isTasksRoute || isProcessesRoute}
      tabs={[
        {
          label: t('team.tasks'),
          icon: ListTodo,
          to: generatePath(ROUTES.team, { teamId: String(teamId) }),
          end: true,
        },
        {
          label: t('team.members'),
          icon: Users,
          to: generatePath(ROUTES.teamMembers, { teamId: String(teamId) }),
        },
        {
          label: t('team.meetings'),
          icon: Calendar,
          to: generatePath(ROUTES.teamMeetings, { teamId: String(teamId) }),
        },
        ...(isPrivileged
          ? [
              {
                label: t('workflowEditor.title'),
                icon: Workflow,
                to: generatePath(ROUTES.teamProcesses, { teamId: String(teamId) }),
              },
            ]
          : []),
      ]}
    >
      <Outlet />
    </Layout>
  )
}
