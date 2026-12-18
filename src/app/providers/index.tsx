import type { PropsWithChildren } from 'react'
import { ThemeProvider } from 'next-themes'
import { Provider } from 'react-redux'

import { Toaster } from '@/shared/ui/sonner'

import { AuthProvider } from './auth-provider'
import { DialogProvider } from './dialog/dialog-provider'
import { store } from './store'

export function Providers({ children }: PropsWithChildren) {
  return (
    <Provider store={store}>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        storageKey="theme"
        disableTransitionOnChange
      >
        <AuthProvider />
        <DialogProvider>{children}</DialogProvider>
        <Toaster />
      </ThemeProvider>
    </Provider>
  )
}
