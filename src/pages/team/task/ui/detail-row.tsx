import type { ReactNode } from 'react'

type DetailRowProps = {
  label: string
  children: ReactNode
}

export function DetailRow({ label, children }: DetailRowProps) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-2 border-b py-2 last:border-b-0">
      <span className="text-muted-foreground text-xs">{label}</span>
      {children}
    </div>
  )
}
