import { useTranslation } from '@/shared/i18n'
import { Avatar, AvatarFallback } from '@/shared/ui/avatar'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/shared/ui/tooltip'

type ExecutorInfoProps = {
  email: string | null
}

export function ExecutorInfo({ email }: ExecutorInfoProps) {
  const { t } = useTranslation()

  if (!email) {
    return <span className="text-muted-foreground text-xs">{t('executor.unassigned')}</span>
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Avatar size="sm">
            <AvatarFallback>{email.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          <p>{email}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
