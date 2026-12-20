import { useController } from 'react-hook-form'
import type { Control, FieldPathByValue, FieldValues } from 'react-hook-form'

import type { ExecutorOption } from '@/entities/team/model/use-executor-options'
import { ExecutorCombobox } from '@/entities/team/ui/executor-combobox'
import type { ExecutorComboboxProps } from '@/entities/team/ui/executor-combobox'

type Props<T extends FieldValues> = Omit<ExecutorComboboxProps, 'value' | 'onValueChange'> & {
  control: Control<T>
  name: FieldPathByValue<T, ExecutorOption | null>
}

export function FormExecutorCombobox<T extends FieldValues>({ control, name, ...props }: Props<T>) {
  const { field } = useController({ control, name })

  return <ExecutorCombobox {...props} value={field.value} onValueChange={field.onChange} />
}
