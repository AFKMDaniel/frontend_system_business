import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

import { Loader2 } from 'lucide-react'

import { useAppSelector } from '@/shared/lib/hooks'
import { selectAccessToken, selectAuthReady } from '@/shared/auth'
import { usePrivileged, userApi } from '@/entities/user'
import { ROUTES } from '@/shared/config'
import { useTeamId } from '@/shared/lib/use-team-id'

type GuardProps = {
  children: ReactNode
  redirectTo?: string
}

type AuthGuardProps = GuardProps & {
  roles?: string[]
  forbiddenPath?: string
}

function RouteLoader() {
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <Loader2 className="size-6 animate-spin" />
    </div>
  )
}

export function GuestGuard({ children, redirectTo = ROUTES.home }: GuardProps) {
  const token = useAppSelector(selectAccessToken)
  const isReady = useAppSelector(selectAuthReady)

  if (!isReady) {
    return <RouteLoader />
  }

  if (token) {
    return <Navigate to={redirectTo} replace />
  }

  return <>{children}</>
}

export function AuthGuard({
  children,
  roles = [],
  redirectTo = ROUTES.login,
  forbiddenPath = ROUTES.forbidden,
}: AuthGuardProps) {
  const token = useAppSelector(selectAccessToken)
  const isReady = useAppSelector(selectAuthReady)
  const location = useLocation()
  const { data: user, isLoading } = userApi.useGetUserMeQuery(undefined, {
    skip: !isReady || !token || roles.length === 0,
  })

  if (!isReady || (roles.length > 0 && isLoading)) {
    return <RouteLoader />
  }

  if (!token) {
    return <Navigate to={redirectTo} replace state={{ from: location }} />
  }

  if (roles.length > 0) {
    const userRoles = user?.roles.map((role) => role.name) ?? []
    const hasAccess = roles.some((role) => userRoles.includes(role))

    if (!hasAccess) {
      return <Navigate to={forbiddenPath} replace />
    }
  }

  return <>{children}</>
}

export function TeamPrivilegedGuard({ children }: GuardProps) {
  const teamId = useTeamId()
  const { isLoading } = userApi.useGetUserMeQuery()
  const isPrivileged = usePrivileged(teamId ?? 0)

  if (isLoading) return <RouteLoader />

  return isPrivileged && teamId !== null && Number.isSafeInteger(teamId) && teamId > 0 ? (
    <>{children}</>
  ) : (
    <Navigate to={ROUTES.forbidden} replace />
  )
}
