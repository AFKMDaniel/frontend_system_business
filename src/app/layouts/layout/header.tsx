import { LogOut, User, UserPlus, type LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router-dom'

import { openDialog } from '@/shared/model'
import { useAppDispatch } from '@/shared/lib/hooks'
import { userApi } from '@/entities/user'
import { useLogoutMutation } from '@/shared/auth'
import { LanguageMenuItems } from '@/features/language'
import { ThemeMenuItems } from '@/features/theme'
import { useTranslation } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'
import { Avatar, AvatarFallback } from '@/shared/ui/avatar'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'

export type HeaderTab = {
  label: string
  to: string
  end?: boolean
  icon: LucideIcon
}

type HeaderProps = {
  title: string
  tabs?: HeaderTab[]
}

export function Header({ title, tabs }: HeaderProps) {
  const dispatch = useAppDispatch()
  const { t } = useTranslation()
  const { data: user } = userApi.useGetUserMeQuery()
  const [logout] = useLogoutMutation()

  return (
    <header className="bg-background sticky top-0 z-40 shrink-0 border-b">
      <div className="flex h-14 w-full items-center justify-between px-4 sm:px-6 lg:px-8">
        <span className="text-base font-semibold">{title}</span>
        <div className="flex items-center gap-3">
          <span className="text-muted-foreground hidden text-sm sm:inline">{user?.email}</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <Avatar>
                  <AvatarFallback>
                    {user?.email ? user.email.charAt(0).toUpperCase() : <User className="size-4" />}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-fit">
              <DropdownMenuItem onSelect={() => dispatch(openDialog({ id: 'join-team' }))}>
                <UserPlus />
                {t('header.joinTeam')}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={() => void logout()}>
                <LogOut />
                {t('header.logOut')}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <LanguageMenuItems />
              <DropdownMenuSeparator />
              <ThemeMenuItems />
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      {tabs && tabs.length > 0 ? (
        <nav className="flex w-full items-center gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                cn(
                  'text-muted-foreground hover:text-foreground flex h-9 shrink-0 items-center gap-2 border-b-2 border-transparent px-3 text-sm font-medium transition-colors',
                  isActive && 'border-primary text-foreground',
                )
              }
            >
              <tab.icon className="size-4 shrink-0" />
              {tab.label}
            </NavLink>
          ))}
        </nav>
      ) : null}
    </header>
  )
}
