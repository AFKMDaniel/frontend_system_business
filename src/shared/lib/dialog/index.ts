import { createContext, useContext } from 'react'

export type AskDialogId = keyof DialogResultMap
export type OpenDialogId = Exclude<keyof DialogPropsMap, AskDialogId>
export type DialogArgs<K extends keyof DialogPropsMap> = undefined extends DialogPropsMap[K]
  ? [props?: DialogPropsMap[K]]
  : [props: DialogPropsMap[K]]

export type DialogResult<T> = { status: 'confirmed'; value: T } | { status: 'cancelled' }
export type OpenDialogControls = { close: () => void }
export type AskDialogControls<T> = { confirm: (value: T) => void; cancel: () => void }

type DialogApi = {
  openDialog: <K extends OpenDialogId>(id: K, ...args: DialogArgs<K>) => void
  askDialog: <K extends AskDialogId>(
    id: K,
    ...args: DialogArgs<K>
  ) => Promise<DialogResult<DialogResultMap[K]>>
}

export const DialogContext = createContext<DialogApi | null>(null)

export function useDialogs() {
  const dialogs = useContext(DialogContext)
  if (!dialogs) throw new Error('useDialogs must be used within DialogProvider')
  return dialogs
}
