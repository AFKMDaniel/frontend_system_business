import type { ExecutorOption } from '@/entities/team/model/use-executor-options'
import { useTranslation } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'
import { Avatar, AvatarFallback } from '@/shared/ui/avatar'
import { Button } from '@/shared/ui/button'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from '@/shared/ui/combobox'

export type ExecutorComboboxProps = {
  items: readonly ExecutorOption[]
  value: ExecutorOption | null
  onValueChange: (option: ExecutorOption | null) => void
  currentUserId?: number
  className?: string
  disabled?: boolean
}

function ExecutorAvatar({ option }: { option: ExecutorOption }) {
  if (option.userId == null) return null

  return (
    <Avatar size="sm" aria-hidden>
      <AvatarFallback>{option.label.charAt(0).toUpperCase()}</AvatarFallback>
    </Avatar>
  )
}

export function ExecutorCombobox({
  items,
  value,
  currentUserId,
  className,
  ...props
}: ExecutorComboboxProps) {
  const { t } = useTranslation()

  return (
    <Combobox
      {...props}
      items={items}
      value={items.find((item) => item.value === value?.value) ?? value}
      itemToStringLabel={(option) => option.label}
      isItemEqualToValue={(option, selected) => option.value === selected.value}
    >
      <ComboboxTrigger
        type="button"
        aria-label={t('task.board.assignee')}
        render={
          <Button
            variant="outline"
            className={cn('w-full justify-between font-normal', className)}
          />
        }
      >
        <ComboboxValue>
          {(option: ExecutorOption | null) =>
            option && (
              <span className="flex min-w-0 items-center gap-2">
                <ExecutorAvatar option={option} />
                <span className="truncate">{option.label}</span>
              </span>
            )
          }
        </ComboboxValue>
      </ComboboxTrigger>
      <ComboboxContent>
        <ComboboxInput
          showTrigger={false}
          aria-label={t('task.board.searchExecutor')}
          placeholder={t('task.board.searchExecutor')}
        />
        <ComboboxEmpty>{t('task.board.noExecutors')}</ComboboxEmpty>
        <ComboboxList>
          {(option: ExecutorOption) => (
            <ComboboxItem key={option.value} value={option}>
              <ExecutorAvatar option={option} />
              <span className="truncate">
                {option.label}
                {option.userId != null && option.userId === currentUserId && (
                  <span className="text-muted-foreground"> ({t('task.board.me')})</span>
                )}
              </span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
