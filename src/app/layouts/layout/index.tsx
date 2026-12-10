import { Suspense, type PropsWithChildren } from 'react'

import { PageLoader } from '@/app/router/page-loader'
import { cn } from '@/shared/lib/utils'

import { Header, type HeaderSettingsTab, type HeaderTab } from './header'

type LayoutProps = PropsWithChildren<{
  title: string
  tabs?: HeaderTab[]
  settingsTabs?: HeaderSettingsTab[]
  fullWidth?: boolean
}>

export function Layout({ title, tabs, settingsTabs, children, fullWidth }: LayoutProps) {
  return (
    <div className={cn(fullWidth ? 'flex h-dvh flex-col overflow-hidden' : 'min-h-dvh')}>
      <Header title={title} tabs={tabs} settingsTabs={settingsTabs} />
      <main
        className={cn(
          'mx-auto w-full px-4 py-8',
          fullWidth ? 'flex min-h-0 max-w-none flex-1 flex-col' : 'max-w-6xl',
        )}
      >
        <Suspense fallback={<PageLoader className={fullWidth ? 'flex-1' : undefined} />}>
          {children}
        </Suspense>
      </main>
    </div>
  )
}
