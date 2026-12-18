import { useState } from 'react'
import { Loader2 } from 'lucide-react'

import { stageApi } from '@/entities/stage'
import type { StageSchema } from '@/entities/stage'
import type { ApiError } from '@/shared/api'
import { useTranslation } from '@/shared/i18n'
import type { OpenDialogControls } from '@/shared/lib/dialog'
import { Button } from '@/shared/ui/button'
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'

export type DeleteStageDialogProps = {
  teamId: number
  stage: Pick<StageSchema, 'id' | 'name'>
}

export function DeleteStageDialog({ teamId, stage, close }: DeleteStageDialogProps & OpenDialogControls) {
  const { t } = useTranslation()

  const [deleteStage, { isLoading }] = stageApi.useDeleteStageMutation()

  const [error, setError] = useState<'inUse' | 'delete' | null>(null)

  async function confirmDelete() {
    setError(null)
    try {
      await deleteStage({ teamId, stageId: stage.id }).unwrap()
      close()
    } catch (failure) {
      setError((failure as ApiError).status === 409 ? 'inUse' : 'delete')
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-lg">{t('stageEditor.confirmDelete')}</DialogTitle>
        <DialogDescription>
          {t('stageEditor.deleteDescription', { name: stage.name })}
        </DialogDescription>
      </DialogHeader>
      {error && (
        <p role="alert" className="text-destructive">
          {t(
            error === 'inUse' ? 'stageEditor.errors.stageInUse' : 'stageEditor.errors.deleteStage',
          )}
        </p>
      )}
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="outline" disabled={isLoading}>
            {t('stageEditor.cancel')}
          </Button>
        </DialogClose>
        <Button variant="destructive" onClick={confirmDelete} disabled={isLoading}>
          {isLoading && <Loader2 aria-hidden className="animate-spin" data-icon="inline-start" />}
          {t('stageEditor.delete')}
        </Button>
      </DialogFooter>
    </>
  )
}
