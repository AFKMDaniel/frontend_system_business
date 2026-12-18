import { useTranslation } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

type ProcessEditorStatusProps = {
  isLoading: boolean
  errorMessage: string
  retry: () => void
}

export function ProcessEditorStatus({ isLoading, errorMessage, retry }: ProcessEditorStatusProps) {
  const { t } = useTranslation()

  return isLoading ? (
    <div className="bg-panel flex min-h-0 flex-col gap-3 border p-3" aria-busy="true">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-20 w-full" />
    </div>
  ) : (
    <div
      role="alert"
      className="bg-panel flex flex-col items-start justify-center gap-3 border p-3"
    >
      <p>{errorMessage}</p>
      <Button variant="outline" onClick={retry}>
        {t('transitionEditor.retry')}
      </Button>
    </div>
  )
}
