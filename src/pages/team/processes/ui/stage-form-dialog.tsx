import { yupResolver } from '@hookform/resolvers/yup'
import { Loader2 } from 'lucide-react'
import { useWatch } from 'react-hook-form'
import { useStore } from 'react-redux'
import { toast } from 'sonner'
import { object, string } from 'yup'

import { stageApi } from '@/entities/stage'
import type { StageSchema } from '@/entities/stage'
import { i18n, useTranslation } from '@/shared/i18n'
import { useAppDispatch, useFormWithErrorHandling } from '@/shared/lib/hooks'
import { closeDialog, selectDialogContent } from '@/shared/model'
import { Button } from '@/shared/ui/button'
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'
import { FormInput } from '@/shared/ui/form'

type StageFormValues = { name: string }

const stageFormSchema = object({
  name: string()
    .trim()
    .required(() => i18n.t('stageEditor.errors.nameRequired'))
    .max(100, () => i18n.t('stageEditor.errors.nameLength')),
})

export type StageFormDialogProps = {
  teamId: number
  stage?: Pick<StageSchema, 'id' | 'name'>
}

export function StageFormDialog({ teamId, stage }: StageFormDialogProps) {
  const { t } = useTranslation()

  const dispatch = useAppDispatch()
  const store = useStore<RootState>()

  const [createStage] = stageApi.useCreateStageMutation()
  const [updateStage] = stageApi.useUpdateStageMutation()

  const {
    control,
    handleSubmit,
    formState: { isDirty, isSubmitting },
    reset,
  } = useFormWithErrorHandling<StageFormValues>({
    resolver: yupResolver(stageFormSchema),
    defaultValues: { name: stage?.name ?? '' },
    fallback: t('stageEditor.errors.saveStage'),
  })

  const name = useWatch({ control, name: 'name' })

  const onSubmit = handleSubmit(async ({ name }) => {
    const activeDialog = selectDialogContent(store.getState())
    if (stage) {
      await updateStage({ teamId, stageId: stage.id, body: { name } }).unwrap()
    } else {
      await createStage({ teamId, body: { name } }).unwrap()
    }
    toast.success(t(stage ? 'stageEditor.stageRenamed' : 'stageEditor.stageCreated'))

    if (selectDialogContent(store.getState()) === activeDialog) {
      reset({ name })
      dispatch(closeDialog())
    }
  })

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle className="text-lg">
          {t(stage ? 'stageEditor.edit' : 'stageEditor.create')}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {t('stageEditor.nameDescription')}
        </DialogDescription>
      </DialogHeader>
      <FormInput
        control={control}
        name="name"
        label={t('stageEditor.name')}
        maxLength={100}
        autoFocus
        className="h-9 text-sm"
      />
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="outline" type="button" disabled={isSubmitting}>
            {t('stageEditor.cancel')}
          </Button>
        </DialogClose>
        <Button
          type="submit"
          disabled={!isDirty || isSubmitting || !name.trim() || name.trim() === stage?.name}
        >
          {isSubmitting && (
            <Loader2 aria-hidden className="animate-spin" data-icon="inline-start" />
          )}
          {t(stage ? 'stageEditor.save' : 'stageEditor.create')}
        </Button>
      </DialogFooter>
    </form>
  )
}
