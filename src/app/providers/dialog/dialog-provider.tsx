import { Suspense, useCallback, useMemo, useState } from 'react'
import type { PropsWithChildren, ReactNode } from 'react'
import { Loader2 } from 'lucide-react'

import { DialogContext } from '@/shared/lib/dialog'
import type { AskDialogId, DialogArgs, DialogResult, OpenDialogId } from '@/shared/lib/dialog'
import { Dialog, DialogContent } from '@/shared/ui/dialog'

import { askDialogRegistry, openDialogRegistry } from './model'

type Entry = {
  id: string
  content: ReactNode
  isOpen: boolean
  trigger: Element | null
  onClose?: () => void
}

export function DialogProvider({ children }: PropsWithChildren) {
  const [layers, setLayers] = useState<Entry[]>([])

  const updateEntry = useCallback((id: string, entry: Partial<Entry>) => {
    setLayers((current) =>
      current.map((layer) => (layer.id === id && layer.isOpen ? { ...layer, ...entry } : layer)),
    )
  }, [])

  const dialogs = useMemo(() => {
    function openDialog<K extends OpenDialogId>(id: K, ...[props]: DialogArgs<K>) {
      const layerId = crypto.randomUUID()
      const close = () => updateEntry(layerId, { isOpen: false })

      const entry: Entry = {
        id: layerId,
        content: openDialogRegistry[id](props as DialogPropsMap[K], { close }),
        isOpen: true,
        trigger: document.activeElement,
      }

      setLayers((current) => [...current, entry])
    }

    function askDialog<K extends AskDialogId>(id: K, ...[props]: DialogArgs<K>) {
      return new Promise<DialogResult<DialogResultMap[K]>>((resolve) => {
        const layerId = crypto.randomUUID()

        const content = askDialogRegistry[id](props as DialogPropsMap[K], {
          cancel: () => updateEntry(layerId, { isOpen: false }),
          confirm: (value) =>
            updateEntry(layerId, {
              isOpen: false,
              onClose: () => resolve({ status: 'confirmed', value }),
            }),
        })

        const entry: Entry = {
          id: layerId,
          content,
          isOpen: true,
          trigger: document.activeElement,
          onClose: () => resolve({ status: 'cancelled' }),
        }

        setLayers((current) => [...current, entry])
      })
    }

    return { openDialog, askDialog }
  }, [updateEntry])

  function handleDialogClosed(dialog: Entry) {
    // Radix can clean up its focus scope while the dialog is still open.
    if (dialog.isOpen) return

    const wasTop = layers.at(-1)?.id === dialog.id
    setLayers((current) => current.filter((layer) => layer.id !== dialog.id))

    const { trigger, onClose } = dialog
    if (wasTop && trigger instanceof HTMLElement && trigger.isConnected) {
      trigger.focus({ preventScroll: true })
    }

    onClose?.()
  }

  return (
    <DialogContext value={dialogs}>
      {children}
      {layers.map((dialog, index) => {
        const zIndex = 50 + index

        return (
          <Dialog
            key={dialog.id}
            open={dialog.isOpen}
            onOpenChange={(open) => {
              if (!open) updateEntry(dialog.id, { isOpen: false })
            }}
          >
            <DialogContent
              overlayStyle={{ zIndex }}
              style={{ zIndex }}
              onCloseAutoFocus={() => handleDialogClosed(dialog)}
            >
              <Suspense
                fallback={
                  <div className="flex justify-center py-8">
                    <Loader2 className="text-muted-foreground size-5 animate-spin" />
                  </div>
                }
              >
                {dialog.content}
              </Suspense>
            </DialogContent>
          </Dialog>
        )
      })}
    </DialogContext>
  )
}
