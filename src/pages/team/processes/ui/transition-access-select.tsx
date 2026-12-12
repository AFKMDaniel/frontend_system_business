import { ChevronDown, LockKeyhole } from 'lucide-react'

import { useTranslation } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'

type TransitionAccessSelectProps = {
  id?: string
  label?: string
  size?: 'default' | 'sm'
  value: boolean
  locked?: boolean
  disabled?: boolean
  onChange: (value: boolean) => void
}

export function TransitionAccessSelect({
  id,
  label,
  size = 'sm',
  value,
  locked,
  disabled,
  onChange,
}: TransitionAccessSelectProps) {
  const { t } = useTranslation()
  const standard = t('transitionEditor.standard')
  const privileged = t('transitionEditor.privileged')
  const standardHint = t('transitionEditor.standardHint')
  const privilegedHint = t('transitionEditor.privilegedHint')
  const access = value ? privileged : standard
  const finalStageHint = t('transitionEditor.finalStagePrivilege')

  if (locked) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            tabIndex={0}
            className="text-warning focus-visible:outline-ring flex min-h-7 max-w-56 items-center gap-1.5 text-xs focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <LockKeyhole className="size-3.5 shrink-0" aria-hidden />
            {size === 'sm' ? privileged : finalStageHint}
          </span>
        </TooltipTrigger>
        {size === 'sm' && <TooltipContent>{finalStageHint}</TooltipContent>}
      </Tooltip>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          id={id}
          type="button"
          size={size}
          variant={value ? 'secondary' : 'outline'}
          className={cn(
            'justify-between',
            value &&
              'bg-warning/10 text-warning hover:bg-warning/15 aria-expanded:bg-warning/10 aria-expanded:text-warning',
          )}
          disabled={disabled}
          aria-label={label ? `${label}: ${access}` : undefined}
        >
          {access}
          <ChevronDown aria-hidden data-icon="inline-end" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup
          value={value ? 'privileged' : 'standard'}
          onValueChange={(selected) => onChange(selected === 'privileged')}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuRadioItem value="standard">{standard}</DropdownMenuRadioItem>
            </TooltipTrigger>
            <TooltipContent side="left" sideOffset={6}>
              {standardHint}
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuRadioItem
                value="privileged"
                className="text-warning focus:text-warning focus:**:text-warning"
              >
                {privileged}
              </DropdownMenuRadioItem>
            </TooltipTrigger>
            <TooltipContent side="left" sideOffset={6}>
              {privilegedHint}
            </TooltipContent>
          </Tooltip>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
