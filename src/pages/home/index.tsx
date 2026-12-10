import { Loader2, Users } from 'lucide-react'

import { useAppDispatch } from '@/shared/lib/hooks'
import { openDialog } from '@/shared/model'
import { UserInfo, userApi } from '@/entities/user'
import { useTranslation } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'

import { TeamListItem } from './ui/team-list-item'

export function HomePage() {
  const dispatch = useAppDispatch()
  const { t } = useTranslation()
  const { data: user, isLoading, isError } = userApi.useGetUserMeQuery()
  const teams = user?.teams ?? []

  const openJoinTeamDialog = () => dispatch(openDialog({ id: 'join-team' }))

  return (
    <div className="mx-auto grid max-w-5xl items-start gap-8 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <section className="min-w-0">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="grid gap-1">
            <h1 className="text-3xl font-semibold tracking-tight">{t('home.teams')}</h1>
            <p className="text-muted-foreground text-sm">{t('home.teamsSubtitle')}</p>
          </div>
          {teams.length > 0 && (
            <Button variant="outline" onClick={openJoinTeamDialog}>
              {t('home.joinTeam')}
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="text-muted-foreground size-6 animate-spin" />
          </div>
        ) : isError ? (
          <p className="text-destructive text-sm">{t('home.teamsError')}</p>
        ) : teams.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed px-6 py-16 text-center">
            <div className="bg-muted text-muted-foreground flex size-12 items-center justify-center rounded-full">
              <Users className="size-5" />
            </div>
            <div>
              <h2 className="text-base font-medium">{t('home.noTeams')}</h2>
              <p className="text-muted-foreground mt-1 text-sm">{t('home.noTeamsHint')}</p>
            </div>
            <Button onClick={openJoinTeamDialog}>{t('home.joinTeam')}</Button>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {teams.map((membership) => (
              <TeamListItem key={membership.team.id} membership={membership} />
            ))}
          </ul>
        )}
      </section>
      <UserInfo />
    </div>
  )
}
