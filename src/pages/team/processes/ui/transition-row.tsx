import { ArrowRight, Trash2 } from 'lucide-react'

import { STAGE_ACCENT } from '@/entities/stage'
import { useTranslation } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { Card, CardAction, CardHeader, CardTitle } from '@/shared/ui/card'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'

import { TransitionAccessSelect } from '@/pages/team/processes/ui/transition-access-select'
import type { TransitionStage } from '@/pages/team/processes/model/transition-editor'

type TransitionRowProps = {
  stage: TransitionStage
  requiresPrivilege: boolean
  locked: boolean
  disabled: boolean
  onChangeAccess: (value: boolean) => void
  onRemove: () => void
}

export function TransitionRow({
  stage,
  requiresPrivilege,
  locked,
  disabled,
  onChangeAccess,
  onRemove,
}: TransitionRowProps) {
  const { t } = useTranslation()
  const removeLabel = t('transitionEditor.removeTo', { name: stage.name })

  return (
    <li className="min-w-0">
      <Card
        size="sm"
        className={cn(
          'border-l-2 py-1.5 shadow-xs transition-shadow hover:shadow-sm',
          STAGE_ACCENT[stage.type],
        )}
      >
        <CardHeader className="items-center gap-2 px-2.5">
          <CardTitle className="flex min-w-0 items-center gap-2">
            <ArrowRight aria-hidden className="text-muted-foreground size-3.5 shrink-0" />
            <span className="min-w-0 font-semibold wrap-break-word">{stage.name}</span>
          </CardTitle>
          <CardAction className="row-span-1 flex items-center gap-1 self-center">
            <TransitionAccessSelect
              label={t('transitionEditor.accessTo', { name: stage.name })}
              value={requiresPrivilege}
              onChange={onChangeAccess}
              locked={locked}
              disabled={disabled}
            />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  className="hover:text-destructive"
                  aria-label={removeLabel}
                  disabled={disabled}
                  onClick={onRemove}
                >
                  <Trash2 aria-hidden />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{removeLabel}</TooltipContent>
            </Tooltip>
          </CardAction>
        </CardHeader>
      </Card>
    </li>
  )
}
