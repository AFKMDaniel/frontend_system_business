import { lazy } from 'react'

// Pages are split into separate chunks and fetched on first navigation.
export const ForbiddenPage = lazy(() =>
  import('@/pages/forbidden').then((module) => ({ default: module.ForbiddenPage })),
)
export const LoginPage = lazy(() =>
  import('@/pages/login').then((module) => ({ default: module.LoginPage })),
)
export const RegisterPage = lazy(() =>
  import('@/pages/register').then((module) => ({ default: module.RegisterPage })),
)
export const HomePage = lazy(() =>
  import('@/pages/home').then((module) => ({ default: module.HomePage })),
)
export const TeamMembersPage = lazy(() =>
  import('@/pages/team/members').then((module) => ({ default: module.TeamMembersPage })),
)
export const TeamMeetingsPage = lazy(() =>
  import('@/pages/team/meetings').then((module) => ({ default: module.TeamMeetingsPage })),
)
export const TeamTasksPage = lazy(() =>
  import('@/pages/team/tasks').then((module) => ({ default: module.TeamTasksPage })),
)
export const TeamTaskPage = lazy(() =>
  import('@/pages/team/task').then((module) => ({ default: module.TeamTaskPage })),
)
export const TeamProcessesPage = lazy(() =>
  import('@/pages/team/processes').then((module) => ({ default: module.TeamProcessesPage })),
)
