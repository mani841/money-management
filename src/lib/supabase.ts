import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// The project URL and publishable (anon) key are designed to be public: they ship in the
// browser bundle. Data is protected by row-level security policies in supabase/schema.sql.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

export const supabaseConfigured = Boolean(url && key)

export const supabase: SupabaseClient | null = supabaseConfigured
  ? createClient(url!, key!, {
      auth: {
        // PKCE puts the login code in the query string (?code=…), which works with the
        // app's hash-based routes (#/…). The implicit flow would clash with them.
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

/** The app's address without query or hash — where email links should return to. */
export function appBaseUrl(): string {
  return `${window.location.origin}${window.location.pathname}`
}
