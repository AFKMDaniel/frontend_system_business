import { useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import { format } from 'date-fns'
import { useForm } from 'react-hook-form'
import type { DateRange } from 'react-day-picker'

import { FormExecutorCombobox, useExecutorOptions } from '@/entities/team'
import type { ExecutorOption } from '@/entities/team'
import { userApi } from '@/entities/user'
import { useTranslation } from '@/shared/i18n'
import { useTeamId } from '@/shared/lib/use-team-id'
import { Button } from '@/shared/ui/button'
import { FilterGroup } from '@/shared/ui/filter-group'
import { FormDatePicker } from '@/shared/ui/form'
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
} from '@/shared/ui/sidebar'

import type { TaskListParams } from '@/entities/task'

import { TaskBoardBody } from '@/pages/team/tasks/ui/task-board-body'

type TaskFilterFormValues = {
  executor: ExecutorOption | null
  dateRange?: DateRange
}

export function TeamTaskBoard() {
  const teamId = useTeamId()
  const skip = teamId == null
  const { t } = useTranslation()

  const { data: currentUser } = userApi.useGetUserMeQuery()
  const members = useExecutorOptions(teamId)

  const executorOptions = useMemo<ExecutorOption[]>(
    () => [{ value: 'all', label: t('task.board.allExecutors') }, ...members],
    [members, t],
  )

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm<TaskFilterFormValues>({
    defaultValues: {
      executor: executorOptions[0],
      dateRange: undefined,
    },
  })
  const [appliedFilters, setAppliedFilters] = useState<{
    executorId: number | null
    dateRange?: DateRange
  }>({ executorId: null })

  const params = useMemo<TaskListParams>(() => {
    const next: TaskListParams = {}
    if (appliedFilters.executorId != null) {
      next.executor_user_id = appliedFilters.executorId
    }
    if (appliedFilters.dateRange?.from) {
      next.start_date = format(appliedFilters.dateRange.from, 'yyyy-MM-dd')
    }
    if (appliedFilters.dateRange?.to) {
      next.end_date = format(appliedFilters.dateRange.to, 'yyyy-MM-dd')
    }
    return next
  }, [appliedFilters])

  const [isFiltersOpen, setIsFiltersOpen] = useState(false)

  const onSubmit = handleSubmit((values) => {
    setAppliedFilters({
      executorId: values.executor?.userId ?? null,
      dateRange: values.dateRange,
    })
    reset(values)
  })

  if (skip) {
    return null
  }

  return (
    <SidebarProvider
      open={isFiltersOpen}
      onOpenChange={setIsFiltersOpen}
      className="min-h-0 flex-1 flex-col gap-4"
      style={{ '--sidebar-width': '17rem' } as CSSProperties}
    >
      <div className="flex shrink-0 items-center justify-between gap-3">
        <h1 className="page-title">{t('team.tasks')}</h1>
        <SidebarTrigger
          variant={isFiltersOpen ? 'default' : 'outline'}
          size="sm"
          label={t('task.board.filters')}
          aria-pressed={isFiltersOpen}
        />
      </div>
      <div className="relative flex min-h-0 w-full flex-1 overflow-hidden">
        <Sidebar
          variant="floating"
          className="absolute h-full p-0 transition-[left,right,width,visibility] group-data-[collapsible=offcanvas]:invisible not-dark:[&>[data-slot=sidebar-inner]]:shadow-none"
        >
          <SidebarHeader className="flex-row items-center justify-between gap-2 border-b px-4 py-3">
            <span className="truncate text-sm font-semibold">{t('task.board.filters')}</span>
            <SidebarTrigger className="md:hidden" aria-label={t('task.board.filters')} />
          </SidebarHeader>

          <SidebarContent>
            <form id="task-filters" onSubmit={onSubmit} className="flex flex-col gap-5 p-4">
              <FilterGroup label={t('task.board.assignee')}>
                <FormExecutorCombobox
                  control={control}
                  name="executor"
                  items={executorOptions}
                  currentUserId={currentUser?.id}
                />
              </FilterGroup>

              <FilterGroup label={t('task.board.dateRange')}>
                <FormDatePicker control={control} name="dateRange" mode="range" />
              </FilterGroup>

              <div className="flex justify-end border-t pt-4">
                <Button type="submit" size="sm" disabled={!isDirty}>
                  {t('task.board.apply')}
                </Button>
              </div>
            </form>
          </SidebarContent>
        </Sidebar>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col md:transition-[padding-left] md:duration-200 md:ease-linear md:peer-data-[state=expanded]:pl-4">
          <TaskBoardBody params={params} />
        </div>
      </div>
    </SidebarProvider>
  )
}
