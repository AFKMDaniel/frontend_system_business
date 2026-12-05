import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

import { useAppDispatch, useAppSelector } from '@/shared/lib/hooks'
import { refreshToken, selectAccessToken, selectAuthStatus } from '@/shared/auth'
import { refreshSession } from '@/shared/api'
import { ROUTES } from '@/shared/config'

export function AuthProvider() {
  const token = useAppSelector(selectAccessToken)
  const status = useAppSelector(selectAuthStatus)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  useEffect(() => {
    if (status === 'idle') {
      void refreshSession<ReturnType<typeof refreshToken>>(dispatch, refreshToken)
    }
  }, [status, dispatch])

  useEffect(() => {
    if (status === 'ready' && !token) {
      navigate(ROUTES.login, { replace: true })
    }
  }, [status, token, navigate])

  return null
}
