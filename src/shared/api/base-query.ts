import {
  fetchBaseQuery,
  type BaseQueryApi,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryMeta,
} from '@reduxjs/toolkit/query/react'

import { API_ENDPOINTS, API_URL } from '@/shared/config'

import { normalizeApiError, type ApiError } from './error'
import { refreshSession, type RefreshActionResult } from './session-refresh'

type RefreshTokenThunk = () => RefreshActionResult

type ReauthExtra = {
  refreshToken?: RefreshTokenThunk
}

const baseQuery = fetchBaseQuery({
  baseUrl: API_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth?.token
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
    return headers
  },
})

function refreshTokens(api: BaseQueryApi): Promise<boolean> {
  const extra = api.extra as ReauthExtra
  if (!extra.refreshToken) return Promise.resolve(false)

  return refreshSession(
    api.dispatch as (thunk: RefreshActionResult) => RefreshActionResult,
    extra.refreshToken,
  )
}

export const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  ApiError,
  object,
  FetchBaseQueryMeta
> = async (args, api, extraOptions) => {
  const url = typeof args === 'string' ? args : args.url
  const result = await baseQuery(args, api, extraOptions)

  if (result.error) {
    const error = normalizeApiError(result.error)

    if (
      (error.kind === 'http' || error.kind === 'validation') &&
      error.status === 401 &&
      url !== API_ENDPOINTS.auth.refresh
    ) {
      const refreshed = await refreshTokens(api)
      if (refreshed) {
        const retry = await baseQuery(args, api, extraOptions)
        if (retry.error) return { error: normalizeApiError(retry.error) }
        return retry
      }
    }

    return { error }
  }

  return result
}
