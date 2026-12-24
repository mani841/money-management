// Admin dashboard data: account activity only (never anyone's plan).
// The database functions are in supabase/admin.sql. They check admin rights on the server,
// so these helpers only shape the results for display.

export interface AdminStats {
  total: number
  confirmed: number
  signedIn7: number
  withPlan: number
  saved7: number
  saved30: number
  weekly: { week: string; signups: number }[]
}

export interface AdminUser {
  email: string
  joinedAt: string
  lastLoginAt: string | null
  confirmed: boolean
  lastSavedAt: string | null
  admin: boolean
}

const num = (v: unknown) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}
const str = (v: unknown) => (typeof v === 'string' && v ? v : null)

/** Shape the JSON from admin_stats(), tolerating missing or odd values. */
export function parseStats(raw: unknown): AdminStats {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const weekly = Array.isArray(o.weekly) ? o.weekly : []
  return {
    total: num(o.total),
    confirmed: num(o.confirmed),
    signedIn7: num(o.signedIn7),
    withPlan: num(o.withPlan),
    saved7: num(o.saved7),
    saved30: num(o.saved30),
    weekly: weekly.map((w) => {
      const r = (w ?? {}) as Record<string, unknown>
      return { week: str(r.week) ?? '', signups: num(r.signups) }
    }),
  }
}

/** Shape the rows from admin_users(). */
export function parseUsers(raw: unknown): AdminUser[] {
  if (!Array.isArray(raw)) return []
  return raw.map((row) => {
    const r = (row ?? {}) as Record<string, unknown>
    return {
      email: str(r.user_email) ?? '',
      joinedAt: str(r.joined_at) ?? '',
      lastLoginAt: str(r.last_login_at),
      confirmed: r.confirmed === true,
      lastSavedAt: str(r.last_saved_at),
      admin: r.admin === true,
    }
  })
}

/** Case-insensitive email search. */
export function filterUsers(users: AdminUser[], query: string): AdminUser[] {
  const q = query.trim().toLowerCase()
  return q ? users.filter((u) => u.email.toLowerCase().includes(q)) : users
}

/** "today", "yesterday", "5 days ago", or a date; "—" when missing. */
export function timeAgo(iso: string | null, now: Date = new Date()): string {
  if (!iso) return '—'
  const t = Date.parse(iso)
  if (Number.isNaN(t)) return '—'
  const days = Math.floor((now.getTime() - t) / 86_400_000)
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 30) return `${days} days ago`
  return new Date(t).toLocaleDateString()
}
