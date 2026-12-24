import type { Session } from '@supabase/supabase-js'
import { createContext, useContext } from 'react'

export type SyncStatus = 'idle' | 'loading' | 'saving' | 'saved' | 'error'

export interface AuthState {
  session: Session | null
  loading: boolean
  sync: SyncStatus
  /** Is the signed-in user an admin? null while still checking. The server enforces this too. */
  isAdmin: boolean | null
  /** One-time message after returning from an email link (e.g. link expired). */
  notice: string | null
  clearNotice: () => void
  signOut: () => Promise<void>
  deleteAccount: () => Promise<string | null> // returns an error message, or null on success
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
