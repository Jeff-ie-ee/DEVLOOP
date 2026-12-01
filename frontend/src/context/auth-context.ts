import { createContext } from 'react'

import type {
  RegisterRequest,
  UserProfile,
} from '../services/api'

// ---------- AUTHENTICATION TYPES ----------

export type AuthStatus =
  | 'loading'
  | 'authenticated'
  | 'unauthenticated'

export interface AuthContextValue {
  user: UserProfile | null
  accessToken: string | null
  status: AuthStatus
  error: string | null

  login: (
    identifier: string,
    password: string
  ) => Promise<void>

  register: (
    details: RegisterRequest
  ) => Promise<UserProfile>

  logout: () => Promise<void>

  clearError: () => void
}

// ---------- AUTHENTICATION CONTEXT ----------

export const AuthContext = createContext<
  AuthContextValue | undefined
>(undefined)