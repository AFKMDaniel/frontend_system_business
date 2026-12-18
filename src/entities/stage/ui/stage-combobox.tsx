import type { StageOption } from '@/entities/stage/model/stage-option'
import { StageComboboxOptions } from '@/entities/stage/ui/stage-combobox-options'
import { Combobox } from '@/shared/ui/combobox'

export type StageComboboxProps<TOption extends StageOption> = {
  id?: string
  label?: string
  className?: string
  items: readonly TOption[]
  value: TOption | null
  disabled?: boolean
  onOpenChange?: (open: boolean) => void
  onOpenChangeComplete?: (open: boolean) => void
  onValueChange: (option: TOption | null) => void
}

export function StageCombobox<TOption extends StageOption>({
  id,
  label,
  className,
  ...props
}: StageComboboxProps<TOption>) {
  return (
    <Combobox
      {...props}
      itemToStringLabel={(option) => option.label}
      isItemEqualToValue={(option, value) => option.value === value.value}
    >
      <StageComboboxOptions id={id} label={label} className={className} />
    </Combobox>
  )
}
