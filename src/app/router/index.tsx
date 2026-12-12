import { Suspense } from 'react'
import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom'

import { Providers } from '@/app/providers'
import { HomeLayout } from '@/app/layouts/home-layout'
import { TeamLayout } from '@/app/layouts/team-layout'
import { ROUTES } from '@/shared/config'
import { AuthGuard, GuestGuard, TeamPrivilegedGuard } from './guards'
import {
  ForbiddenPage,
  HomePage,
  LoginPage,
  RegisterPage,
  TeamMeetingsPage,
  TeamMembersPage,
  TeamProcessesPage,
  TeamTaskPage,
  TeamTasksPage,
} from './lazy-pages'
import { PageLoader } from './page-loader'

export const router = createBrowserRouter([
  {
    element: (
      <Providers>
        <Suspense fallback={<PageLoader className="min-h-dvh items-center" />}>
          <Outlet />
        </Suspense>
      </Providers>
    ),
    children: [
      {
        path: ROUTES.login,
        element: (
          <GuestGuard>
            <LoginPage />
          </GuestGuard>
        ),
      },
      {
        path: ROUTES.register,
        element: (
          <GuestGuard>
            <RegisterPage />
          </GuestGuard>
        ),
      },
      {
        path: ROUTES.home,
        element: (
          <AuthGuard>
            <HomeLayout />
          </AuthGuard>
        ),
        children: [{ index: true, element: <HomePage /> }],
      },
      {
        path: ROUTES.team,
        element: (
          <AuthGuard>
            <TeamLayout />
          </AuthGuard>
        ),
        children: [
          { index: true, element: <TeamTasksPage /> },
          { path: ROUTES.teamTask, element: <TeamTaskPage /> },
          { path: ROUTES.teamMembers, element: <TeamMembersPage /> },
          { path: ROUTES.teamMeetings, element: <TeamMeetingsPage /> },
          {
            path: ROUTES.teamProcesses,
            element: (
              <TeamPrivilegedGuard>
                <TeamProcessesPage />
              </TeamPrivilegedGuard>
            ),
          },
          { path: ROUTES.teamStages, element: <Navigate to=".." relative="path" replace /> },
          {
            path: ROUTES.teamTransitions,
            element: <Navigate to=".." relative="path" replace />,
          },
        ],
      },
      {
        path: ROUTES.forbidden,
        element: <ForbiddenPage />,
      },
      {
        path: '*',
        element: <Navigate to={ROUTES.home} replace />,
      },
    ],
  },
])
