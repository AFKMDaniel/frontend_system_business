import { useController } from 'react-hook-form'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'

import type { StageOption } from '@/entities/stage/model/stage-option'
import { StageCombobox } from '@/entities/stage/ui/stage-combobox'
import type { StageComboboxProps } from '@/entities/stage/ui/stage-combobox'

type FormStageComboboxProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TOption extends StageOption,
> = Omit<StageComboboxProps<TOption>, 'value' | 'onValueChange' | 'items'> & {
  control: Control<TFieldValues>
  name: TName
  items: readonly TOption[]
}

export function FormStageCombobox<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TOption extends StageOption,
>({ control, name, ...props }: FormStageComboboxProps<TFieldValues, TName, TOption>) {
  const { field } = useController({ control, name })

  return (
    <StageCombobox
      {...props}
      value={field.value as TOption | null}
      onValueChange={field.onChange}
    />
  )
}
