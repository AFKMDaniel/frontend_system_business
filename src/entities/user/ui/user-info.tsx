import { Loader2 } from 'lucide-react'

import { useTranslation } from '@/shared/i18n'
import { Avatar, AvatarFallback } from '@/shared/ui/avatar'

import { getRoleLabel } from '../lib/get-role-label'
import { userApi } from '../api/user'
import { cn } from '@/shared/lib/utils'

export function UserInfo() {
  const { t } = useTranslation()
  const { data: user, isLoading, isError } = userApi.useGetUserMeQuery()

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="text-muted-foreground size-5 animate-spin" />
      </div>
    )
  }

  if (isError || !user) {
    return <p className="text-destructive py-6 text-center text-sm">{t('userInfo.loadError')}</p>
  }

  return (
    <div className="bg-card flex min-w-0 items-center gap-3 border p-4 text-left">
      <Avatar className="size-10 shrink-0">
        <AvatarFallback className="font-semibold">
          {user.email.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-sm font-semibold break-all">{user.email}</p>
        <div className="flex flex-wrap items-center gap-1.5">
          {user.roles.map((role) => (
            <span key={role.name} className={cn("text-muted-foreground text-xs", role.name === 'admin' && 'text-warning')}>
              {getRoleLabel(t, role.name)}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
