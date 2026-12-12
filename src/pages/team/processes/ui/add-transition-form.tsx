import { useEffect, useId } from 'react'
import { useController, useForm, useWatch } from 'react-hook-form'

import { FormStageCombobox } from '@/entities/stage'
import type { StageType } from '@/entities/stage'
import { useTranslation } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { Field, FieldGroup, FieldLabel } from '@/shared/ui/field'

import { requiresFinalStagePrivilege } from '@/pages/team/processes/model/transition-editor'
import type {
  TransitionStage,
  TransitionStageOption,
} from '@/pages/team/processes/model/transition-editor'
import { TransitionAccessSelect } from '@/pages/team/processes/ui/transition-access-select'

type AddTransitionFormProps = {
  sourceType: StageType
  destinations: TransitionStageOption[]
  disabled: boolean
  onAdd: (destination: TransitionStage, requiresPrivilege: boolean) => void
  onCancel: () => void
}

type AddTransitionValues = {
  destination: TransitionStageOption | null
  requiresPrivilege: boolean
}

export function AddTransitionForm({
  sourceType,
  destinations,
  disabled,
  onAdd,
  onCancel,
}: AddTransitionFormProps) {
  const { t } = useTranslation()

  const targetId = useId()
  const accessId = useId()

  const {
    control,
    handleSubmit,
    setValue,
    formState: { isDirty },
  } = useForm<AddTransitionValues>({
    defaultValues: { destination: null, requiresPrivilege: false },
  })

  const selected = useWatch({ control, name: 'destination' })

  const { field: privilege } = useController({ control, name: 'requiresPrivilege' })

  const locked = sourceType === 'END' || selected?.stage.type === 'END'

  useEffect(() => {
    if (selected && !destinations.some((option) => option.value === selected.value)) {
      setValue('destination', destinations[0] ?? null, { shouldDirty: true })
    }
  }, [selected, destinations, setValue])

  return (
    <form
      onSubmit={handleSubmit(({ requiresPrivilege }) => {
        if (!disabled && selected) {
          onAdd(
            selected.stage,
            requiresPrivilege || requiresFinalStagePrivilege(sourceType, selected.stage.type),
          )
        }
      })}
    >
      <FieldGroup className="grid gap-3 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor={targetId}>{t('transitionEditor.destination')}</FieldLabel>
          <FormStageCombobox
            id={targetId}
            control={control}
            name="destination"
            items={destinations}
            disabled={disabled}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={locked ? undefined : accessId}>
            {t('transitionEditor.access')}
          </FieldLabel>
          <TransitionAccessSelect
            id={accessId}
            size="default"
            value={privilege.value}
            onChange={privilege.onChange}
            locked={locked}
            disabled={disabled}
          />
        </Field>
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <Button type="submit" disabled={disabled || !isDirty || !selected}>
            {t('transitionEditor.add')}
          </Button>
          <Button type="button" variant="ghost" onClick={onCancel}>
            {t('transitionEditor.cancel')}
          </Button>
        </div>
      </FieldGroup>
    </form>
  )
}
