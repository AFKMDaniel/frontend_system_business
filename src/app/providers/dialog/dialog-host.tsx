import { createElement, Suspense } from 'react'
import type { AnimationEvent, ReactNode } from 'react'
import { Loader2 } from 'lucide-react'

import { useAppDispatch, useAppSelector } from '@/shared/lib/hooks'
import {
  clearDialogContent,
  closeDialog,
  selectDialogContent,
  selectDialogIsOpen,
} from '@/shared/model'
import { Dialog, DialogContent } from '@/shared/ui/dialog'

import { dialogRegistry } from './model'

function renderDialog<K extends DialogId>(id: K, props?: DialogPropsMap[K]): ReactNode {
  const Content = dialogRegistry[id]
  return createElement(Content, props)
}

export function DialogHost() {
  const dispatch = useAppDispatch()
  const isOpen = useAppSelector(selectDialogIsOpen)
  const content = useAppSelector(selectDialogContent)

  const handleAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (!isOpen && event.target === event.currentTarget) {
      dispatch(clearDialogContent())
    }
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          dispatch(closeDialog())
          content?.onClose?.()
        }
      }}
    >
      <DialogContent onAnimationEnd={handleAnimationEnd}>
        <Suspense
          fallback={
            <div className="flex justify-center py-8">
              <Loader2 className="text-muted-foreground size-5 animate-spin" />
            </div>
          }
        >
          {content ? renderDialog(content.id, content.props) : null}
        </Suspense>
      </DialogContent>
    </Dialog>
  )
}
