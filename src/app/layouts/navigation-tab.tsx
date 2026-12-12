import type { LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router-dom'

import { cn } from '@/shared/lib/utils'

export type NavigationTabProps = {
  label: string
  to: string
  end?: boolean
  icon?: LucideIcon
}

export function NavigationTab({ to, end, label, icon: Icon }: NavigationTabProps) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'text-muted-foreground hover:text-foreground hover:bg-muted/60 focus-visible:outline-foreground flex h-10 shrink-0 items-center gap-1.5 border-b-2 border-transparent px-2 text-sm font-medium transition-colors focus-visible:-outline-offset-2 sm:gap-2 sm:px-2.5',
          isActive && 'border-foreground text-foreground',
        )
      }
    >
      {Icon && <Icon aria-hidden className="size-4 shrink-0" />}
      {label}
    </NavLink>
  )
}
