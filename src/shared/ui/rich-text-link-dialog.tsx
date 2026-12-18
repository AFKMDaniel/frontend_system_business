import { useState } from 'react'

import { useTranslation } from '@/shared/i18n'
import type { AskDialogControls } from '@/shared/lib/dialog'
import { Button } from '@/shared/ui/button'
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'

export type RichTextLinkDialogProps = {
  url: string
  hasExistingLink: boolean
}

export type LinkDialogResult = { type: 'apply'; url: string } | { type: 'remove' }

export function RichTextLinkDialog({
  url,
  hasExistingLink,
  confirm,
  cancel,
}: RichTextLinkDialogProps & AskDialogControls<LinkDialogResult>) {
  const { t } = useTranslation()

  const [value, setValue] = useState(url)

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    event.stopPropagation()

    const trimmed = value.trim()
    confirm(trimmed ? { type: 'apply', url: trimmed } : { type: 'remove' })
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{t('richText.linkTitle')}</DialogTitle>
        <DialogDescription>{t('richText.linkDescription')}</DialogDescription>
      </DialogHeader>
      <form id="rich-text-link-form" onSubmit={onSubmit} noValidate className="flex flex-col gap-2">
        <Label htmlFor="rich-text-link-url">{t('richText.linkUrlLabel')}</Label>
        <Input
          id="rich-text-link-url"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="https://"
          autoFocus
        />
      </form>
      <DialogFooter>
        <Button type="button" variant="ghost" onClick={cancel}>
          {t('richText.linkCancel')}
        </Button>
        {hasExistingLink && (
          <Button type="button" variant="outline" onClick={() => confirm({ type: 'remove' })}>
            {t('richText.linkRemove')}
          </Button>
        )}
        <Button type="submit" form="rich-text-link-form">
          {t('richText.linkApply')}
        </Button>
      </DialogFooter>
    </>
  )
}
