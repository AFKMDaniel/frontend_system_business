import { yupResolver } from '@hookform/resolvers/yup'
import { useForm } from 'react-hook-form'
import { number, object } from 'yup'

import type { GradeTask } from '@/entities/task'
import { i18n, useTranslation } from '@/shared/i18n'
import type { AskDialogControls } from '@/shared/lib/dialog'
import { Button } from '@/shared/ui/button'
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/shared/ui/field'
import { FormRating } from '@/shared/ui/form'

const gradeSchema = object({
  grade: number()
    .integer(() => i18n.t('task.gradeDialog.errors.gradeRange'))
    .min(1, () => i18n.t('task.gradeDialog.errors.gradeRange'))
    .max(5, () => i18n.t('task.gradeDialog.errors.gradeRange'))
    .required(() => i18n.t('task.gradeDialog.errors.gradeRequired')),
})

type GradeTaskFormValues = { grade: number }

export function GradeTaskDialog({ confirm }: AskDialogControls<{ grade: GradeTask }>) {
  const { t } = useTranslation()

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<GradeTaskFormValues>({
    resolver: yupResolver(gradeSchema),
    defaultValues: { grade: 0 },
  })

  const onSubmit = handleSubmit(({ grade }) => {
    confirm({ grade: grade as GradeTask })
  })

  return (
    <>
      <DialogHeader>
        <DialogTitle>{t('task.gradeDialog.title')}</DialogTitle>
        <DialogDescription>{t('task.gradeDialog.description')}</DialogDescription>
      </DialogHeader>
      <form id="grade-task-form" onSubmit={onSubmit} noValidate>
        <Field>
          <FieldLabel>{t('task.gradeDialog.gradeLabel')}</FieldLabel>
          <FormRating control={control} name="grade" />
          <FieldError errors={[errors?.grade]} />
        </Field>
      </form>
      <DialogFooter>
        <Button form="grade-task-form" type="submit">
          {t('task.gradeDialog.submit')}
        </Button>
      </DialogFooter>
    </>
  )
}
