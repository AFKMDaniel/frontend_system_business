import { House, LogOut, User, UserPlus, type LucideIcon } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'

import { openDialog } from '@/shared/model'
import { useAppDispatch } from '@/shared/lib/hooks'
import { userApi } from '@/entities/user'
import { useLogoutMutation } from '@/shared/auth'
import { LanguageMenuItems } from '@/features/language'
import { ThemeMenuItems } from '@/features/theme'
import { useTranslation } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'
import { ROUTES } from '@/shared/config'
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

export type HeaderSettingsTab = Pick<HeaderTab, 'label' | 'icon'>

type HeaderProps = {
  title: string
  tabs?: HeaderTab[]
  settingsTabs?: HeaderSettingsTab[]
}

export function Header({ title, tabs, settingsTabs }: HeaderProps) {
  const dispatch = useAppDispatch()
  const { t } = useTranslation()
  const { data: user } = userApi.useGetUserMeQuery()
  const [logout] = useLogoutMutation()

  return (
    <header className="bg-background sticky top-0 z-40 shrink-0 border-b">
      <div
        className={cn(
          'flex h-14 w-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8',
          tabs && 'bg-muted/50 border-b',
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          {tabs && (
            <Button
              asChild
              size="icon"
              variant="outline"
              className="focus-visible:border-foreground focus-visible:ring-foreground/30"
            >
              <Link to={ROUTES.home} aria-label={t('home.title')} title={t('home.title')}>
                <House aria-hidden />
              </Link>
            </Button>
          )}
          <span className="truncate text-base font-semibold" title={title}>
            {title}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="text-muted-foreground hidden text-sm sm:inline">{user?.email}</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t('header.profile')}
                className="focus-visible:border-foreground focus-visible:ring-foreground/30 rounded-full"
              >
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
        <nav
          aria-label={t('header.teamNavigation')}
          className="flex w-full flex-wrap items-center px-3 sm:px-6 lg:px-8"
        >
          <HeaderLinks tabs={tabs} />
          {settingsTabs?.map((tab) => (
            <span key={tab.label} title={t('header.sectionUnavailable')}>
              <Button
                type="button"
                disabled
                variant="ghost"
                aria-description={t('header.sectionUnavailable')}
                className="text-muted-foreground h-10 gap-1.5 px-2 text-sm sm:gap-2 sm:px-2.5"
              >
                <tab.icon aria-hidden />
                {tab.label}
              </Button>
            </span>
          ))}
        </nav>
      ) : null}
    </header>
  )
}

function HeaderLinks({ tabs }: { tabs: HeaderTab[] }) {
  return tabs.map((tab) => (
    <NavLink
      key={tab.to}
      to={tab.to}
      end={tab.end}
      className={({ isActive }) =>
        cn(
          'text-muted-foreground hover:text-foreground hover:bg-muted/60 focus-visible:outline-foreground flex h-10 shrink-0 items-center gap-1.5 border-b-2 border-transparent px-2 text-sm font-medium transition-colors focus-visible:-outline-offset-2 sm:gap-2 sm:px-2.5',
          isActive && 'border-foreground text-foreground',
        )
      }
    >
      <tab.icon aria-hidden className="size-4 shrink-0" />
      {tab.label}
    </NavLink>
  ))
}
