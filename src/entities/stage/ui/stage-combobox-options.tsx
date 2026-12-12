import { STAGE_ACCENT } from '@/entities/stage/ui/stage-accent'
import { useTranslation } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'
import {
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from '@/shared/ui/combobox'
import { Button } from '@/shared/ui/button'

import type { StageOption } from '@/entities/stage/model/stage-option'

export function StageComboboxOptions({
  id,
  className,
  label,
}: {
  id?: string
  className?: string
  label?: string
}) {
  const { t } = useTranslation()

  return (
    <>
      <ComboboxValue>
        {(option: StageOption | null) => (
          <ComboboxTrigger
            id={id}
            aria-label={label}
            type="button"
            render={
              <Button
                variant="outline"
                className={cn('relative w-full justify-between font-normal', className)}
              />
            }
          >
            {option && (
              <span
                aria-hidden
                className={cn(
                  'pointer-events-none absolute inset-y-0 left-0 border-l-2',
                  STAGE_ACCENT[option.stage.type],
                )}
              />
            )}
            <span className="min-w-0 truncate">
              {option?.label ?? t('stageSelect.placeholder')}
            </span>
          </ComboboxTrigger>
        )}
      </ComboboxValue>
      <ComboboxContent className="min-w-(--anchor-width)">
        <ComboboxInput
          showTrigger={false}
          aria-label={t('stageSelect.search')}
          placeholder={t('stageSelect.search')}
        />
        <ComboboxEmpty>{t('stageSelect.empty')}</ComboboxEmpty>
        <ComboboxList className="flex flex-col gap-1 p-1">
          {(option: StageOption) => (
            <ComboboxItem
              key={option.value}
              value={option}
              className={cn(
                'bg-card border border-l-2 py-2.5 shadow-xs',
                STAGE_ACCENT[option.stage.type],
              )}
            >
              <span className="min-w-0 wrap-break-word">{option.label}</span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </>
  )
}
