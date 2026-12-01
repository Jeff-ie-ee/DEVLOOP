import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import {
  ApiError,
  getCurrentUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  registerUser,
  type RegisterRequest,
  type UserProfile,
} from '../services/api'

import {
  AuthContext,
  type AuthContextValue,
  type AuthStatus,
} from './auth-context'

// ---------- TYPES ----------

interface AuthProviderProps {
  children: ReactNode
}

// ---------- SHARED REFRESH REQUEST ----------

// Prevent duplicate refresh requests.
let refreshRequest:
  | ReturnType<typeof refreshAccessToken>
  | null = null

function getSharedRefreshRequest() {
  if (!refreshRequest) {
    refreshRequest = refreshAccessToken().finally(() => {
      refreshRequest = null
    })
  }

  return refreshRequest
}

// ---------- ERROR HANDLING ----------

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'An unexpected error occurred.'
}

// ---------- PROVIDER ----------

export function AuthProvider({
  children,
}: AuthProviderProps) {

  const [user, setUser] =
    useState<UserProfile | null>(null)

  // Access token remains in application memory.
  const [accessToken, setAccessToken] =
    useState<string | null>(null)

  const [status, setStatus] =
    useState<AuthStatus>('loading')

  const [error, setError] =
    useState<string | null>(null)

  // Time until the next refresh attempt.
  const [refreshDelayMs, setRefreshDelayMs] =
    useState<number | null>(null)

  // ---------- RESTORE SESSION ----------

  useEffect(() => {
    let active = true

    async function restoreSession() {
      try {
        const tokens = await getSharedRefreshRequest()

        const profile = await getCurrentUser(
          tokens.access_token
        )

        if (!active) return

        setAccessToken(tokens.access_token)
        setUser(profile)

        // Refresh 60 seconds before token expiry.
        setRefreshDelayMs(
          Math.max(
            tokens.expires_in * 1000 - 60_000,
            1000
          )
        )

        setStatus('authenticated')
        setError(null)

      } catch (cause) {
        if (!active) return

        setAccessToken(null)
        setUser(null)
        setRefreshDelayMs(null)
        setStatus('unauthenticated')

        if (
          !(
            cause instanceof ApiError &&
            cause.status === 401
          )
        ) {
          setError(getErrorMessage(cause))
        }
      }
    }

    void restoreSession()

    return () => {
      active = false
    }
  }, [])

  // ---------- REFRESH SESSION ----------

  const refreshSession = useCallback(async () => {
    try {
      const tokens = await getSharedRefreshRequest()

      const profile = await getCurrentUser(
        tokens.access_token
      )

      setAccessToken(tokens.access_token)
      setUser(profile)

      // Schedule the next refresh.
      setRefreshDelayMs(
        Math.max(
          tokens.expires_in * 1000 - 60_000,
          1000
        )
      )

      setStatus('authenticated')
      setError(null)

    } catch (cause) {

      if (
        cause instanceof ApiError &&
        cause.status === 401
      ) {
        // Refresh session has expired or been revoked.
        setAccessToken(null)
        setUser(null)
        setRefreshDelayMs(null)
        setStatus('unauthenticated')

        setError(
          'Your session has expired. Please sign in again.'
        )

      } else {
        // Retry after a temporary connection failure.
        setError(getErrorMessage(cause))
        setRefreshDelayMs(15_000)
      }

      throw cause
    }
  }, [])

  // ---------- AUTOMATIC TOKEN REFRESH ----------

  useEffect(() => {
    if (
      status !== 'authenticated' ||
      refreshDelayMs === null
    ) {
      return
    }

    const timer = window.setTimeout(() => {
      void refreshSession().catch(() => undefined)
    }, refreshDelayMs)

    return () => {
      window.clearTimeout(timer)
    }

  }, [
    status,
    refreshDelayMs,
    refreshSession,
  ])

  // ---------- LOGIN ----------

  const login = useCallback(
    async (
      identifier: string,
      password: string
    ) => {
      setError(null)

      try {
        const tokens = await loginUser({
          identifier,
          password,
        })

        const profile = await getCurrentUser(
          tokens.access_token
        )

        setAccessToken(tokens.access_token)
        setUser(profile)

        setRefreshDelayMs(
          Math.max(
            tokens.expires_in * 1000 - 60_000,
            1000
          )
        )

        setStatus('authenticated')

      } catch (cause) {
        setError(getErrorMessage(cause))
        throw cause
      }
    },
    []
  )

  // ---------- REGISTER ----------

  const register = useCallback(
    async (details: RegisterRequest) => {
      setError(null)

      try {
        return await registerUser(details)

      } catch (cause) {
        setError(getErrorMessage(cause))
        throw cause
      }
    },
    []
  )

  // ---------- LOGOUT ----------

  const logout = useCallback(async () => {
    setError(null)

    try {
      await logoutUser()

    } catch (cause) {
      setError(getErrorMessage(cause))
      throw cause

    } finally {
      setAccessToken(null)
      setUser(null)
      setRefreshDelayMs(null)
      setStatus('unauthenticated')
    }
  }, [])

  // ---------- CLEAR ERROR ----------

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  // ---------- CONTEXT VALUE ----------

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accessToken,
      status,
      error,
      login,
      register,
      logout,
      clearError,
    }),
    [
      user,
      accessToken,
      status,
      error,
      login,
      register,
      logout,
      clearError,
    ]
  )

  // ---------- PROVIDER RENDER ----------

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}