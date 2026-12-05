export type RefreshActionResult = {
  unwrap: () => Promise<unknown>
}

let refreshPromise: Promise<boolean> | null = null

/**
 * Single-flight session refresh shared by the bootstrap flow and the
 * reauth base query, so concurrent callers (including StrictMode double
 * effects) trigger only one refresh request.
 */
export function refreshSession<TThunk>(
  dispatch: (thunk: TThunk) => RefreshActionResult,
  createRefreshAction: () => TThunk,
): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = dispatch(createRefreshAction())
      .unwrap()
      .then(() => true)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null
      })
  }

  return refreshPromise
}
