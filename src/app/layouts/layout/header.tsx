import { House, LogOut, User, UserPlus } from 'lucide-react'
import { Link } from 'react-router-dom'

import { userApi } from '@/entities/user'
import { useLogoutMutation } from '@/shared/auth'
import { LanguageMenuItems } from '@/features/language'
import { ThemeMenuItems } from '@/features/theme'
import { useTranslation } from '@/shared/i18n'
import { useDialogs } from '@/shared/lib/dialog'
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

import { NavigationTab, type NavigationTabProps } from '@/app/layouts/navigation-tab'

type HeaderProps = {
  title: string
  tabs?: NavigationTabProps[]
}

export function Header({ title, tabs }: HeaderProps) {
  const { t } = useTranslation()
  const { openDialog } = useDialogs()
  const { data: user } = userApi.useGetUserMeQuery()
  const [logout] = useLogoutMutation()

  return (
    <header className="bg-background sticky top-0 z-40 shrink-0 border-b">
      <div
        className={cn(
          'bg-panel flex h-14 w-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8',
          tabs && 'border-b',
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
              <DropdownMenuItem onSelect={() => openDialog('join-team')}>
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
          {tabs.map((tab) => (
            <NavigationTab key={tab.to} {...tab} />
          ))}
        </nav>
      ) : null}
    </header>
  )
}
