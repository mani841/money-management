import { useCallback, useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAuth } from '../../auth/context'
import { Badge, Button, Card, PageHeader, Stat } from '../../components/ui'
import { filterUsers, parseStats, parseUsers, timeAgo, type AdminStats, type AdminUser } from '../../lib/admin'
import { downloadCsv } from '../../lib/exportCsv'
import { supabase } from '../../lib/supabase'
import { Alert } from './AuthShell'

const shortDate = (iso: string) => (iso ? new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '')
const fullDate = (iso: string | null) => (iso ? new Date(iso).toLocaleString() : '')

type AdminFetch = { stats: AdminStats; users: AdminUser[] } | { error: string }

/** Both admin functions refuse non-admins on the server (supabase/admin.sql). */
async function fetchAdminData(): Promise<AdminFetch> {
  if (!supabase) return { error: 'Accounts are not configured.' }
  const [s, u] = await Promise.all([supabase.rpc('admin_stats'), supabase.rpc('admin_users')])
  const err = s.error ?? u.error
  if (err) return { error: err.message }
  return { stats: parseStats(s.data), users: parseUsers(u.data) }
}

function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [users, setUsers] = useState<AdminUser[]>([])
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [loadedAt, setLoadedAt] = useState<Date | null>(null)

  const apply = useCallback((r: AdminFetch) => {
    if ('error' in r) return setError(r.error)
    setError(null)
    setStats(r.stats)
    setUsers(r.users)
    setLoadedAt(new Date())
  }, [])

  useEffect(() => {
    let cancelled = false
    void fetchAdminData().then((r) => !cancelled && apply(r)) // fetch once when the page opens
    return () => {
      cancelled = true
    }
  }, [apply])
  const refresh = () => void fetchAdminData().then(apply)

  const shown = filterUsers(users, query)
  const exportCsv = () =>
    downloadCsv(`users-${new Date().toISOString().slice(0, 10)}.csv`, users, [
      { header: 'Email', value: (u) => u.email },
      { header: 'Joined', value: (u) => u.joinedAt },
      { header: 'Last login', value: (u) => u.lastLoginAt },
      { header: 'Email confirmed', value: (u) => (u.confirmed ? 'yes' : 'no') },
      { header: 'Last saved', value: (u) => u.lastSavedAt },
      { header: 'Admin', value: (u) => (u.admin ? 'yes' : 'no') },
    ])

  return (
    <div className="space-y-5">
      <PageHeader
        title="Admin"
        subtitle="Account activity only. Users' plans (budget, goals, holdings…) stay private, and this page can't read them."
      />
      {error && <Alert tone="error">Could not load admin data: {error}</Alert>}

      {stats && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          <Stat label="Registered" value={stats.total} />
          <Stat label="Email confirmed" value={stats.confirmed} hint={`${stats.total - stats.confirmed} not yet`} />
          <Stat label="Saved a plan" value={stats.withPlan} />
          <Stat label="Active · 7 days" value={stats.saved7} hint="saved changes" />
          <Stat label="Active · 30 days" value={stats.saved30} hint="saved changes" />
          <Stat label="Logged in · 7 days" value={stats.signedIn7} hint="typed their password" />
        </div>
      )}

      {stats && (
        <Card title="Sign-ups per week (last 12 weeks)">
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={stats.weekly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="week" tickFormatter={shortDate} fontSize={12} />
                <YAxis allowDecimals={false} fontSize={12} width={30} />
                <Tooltip labelFormatter={(w) => `Week of ${shortDate(String(w))}`} formatter={(v) => [v, 'Sign-ups']} />
                <Bar dataKey="signups" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      <Card title={`Accounts (${users.length})`}>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <input
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            placeholder="Search by email…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search by email"
          />
          <Button variant="ghost" onClick={refresh}>↻ Refresh</Button>
          <Button variant="ghost" onClick={exportCsv}>⤓ Download CSV</Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="py-2 pr-3">Email</th>
                <th className="py-2 pr-3">Joined</th>
                <th className="py-2 pr-3">Last login</th>
                <th className="py-2 pr-3">Last saved</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((u) => (
                <tr key={u.email + u.joinedAt} className="border-b border-slate-100">
                  <td className="break-all py-2 pr-3 font-medium text-slate-800">{u.email}</td>
                  <td className="whitespace-nowrap py-2 pr-3" title={fullDate(u.joinedAt)}>{timeAgo(u.joinedAt)}</td>
                  <td className="whitespace-nowrap py-2 pr-3" title={fullDate(u.lastLoginAt)}>{timeAgo(u.lastLoginAt)}</td>
                  <td className="whitespace-nowrap py-2 pr-3" title={fullDate(u.lastSavedAt)}>{timeAgo(u.lastSavedAt)}</td>
                  <td className="space-x-1 whitespace-nowrap py-2">
                    {u.confirmed ? <Badge tone="green">confirmed</Badge> : <Badge tone="amber">unconfirmed</Badge>}
                    {u.admin && <Badge tone="blue">admin</Badge>}
                  </td>
                </tr>
              ))}
              {!shown.length && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-400">{users.length ? 'No matching email' : stats ? 'No accounts yet' : 'Loading…'}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {loadedAt && <p className="mt-3 text-xs text-slate-400">Updated {loadedAt.toLocaleTimeString()}. “Last login” only changes when someone types their password; staying signed in doesn’t count, so “Last saved” is the better sign of activity.</p>}
      </Card>
    </div>
  )
}

export default function Admin() {
  const { isAdmin } = useAuth()
  if (isAdmin === null) return <div className="py-20 text-center text-slate-400">Checking access…</div>
  if (!isAdmin) {
    return (
      <div className="space-y-5">
        <PageHeader title="Admin" />
        <Alert tone="error">This page is only for admins.</Alert>
      </div>
    )
  }
  return <AdminDashboard />
}
