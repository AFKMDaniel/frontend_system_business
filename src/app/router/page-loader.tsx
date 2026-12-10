import { Loader2 } from 'lucide-react'

import { useTranslation } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'

type PageLoaderProps = {
  className?: string
}

export function PageLoader({ className }: PageLoaderProps) {
  const { t } = useTranslation()

  return (
    <div role="status" className={cn('flex w-full justify-center py-16', className)}>
      <Loader2 className="text-muted-foreground size-6 animate-spin" />
      <span className="sr-only">{t('common.loading')}</span>
    </div>
  )
}
