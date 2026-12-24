import { describe, expect, it } from 'vitest'
import { filterUsers, parseStats, parseUsers, timeAgo } from '../src/lib/admin'

describe('admin helpers', () => {
  it('parses admin_stats JSON and fills gaps with zeros', () => {
    const s = parseStats({ total: 12, confirmed: '10', withPlan: 9, weekly: [{ week: '2026-12-21', signups: 3 }, null] })
    expect(s.total).toBe(12)
    expect(s.confirmed).toBe(10)
    expect(s.signedIn7).toBe(0)
    expect(s.weekly).toEqual([{ week: '2026-12-21', signups: 3 }, { week: '', signups: 0 }])
    expect(parseStats(null).weekly).toEqual([])
  })

  it('parses admin_users rows', () => {
    const [u] = parseUsers([
      { user_email: 'a@x.com', joined_at: '2026-12-20T10:00:00Z', last_login_at: null, confirmed: true, last_saved_at: '2026-12-24T01:00:00Z', admin: false },
    ])
    expect(u).toEqual({ email: 'a@x.com', joinedAt: '2026-12-20T10:00:00Z', lastLoginAt: null, confirmed: true, lastSavedAt: '2026-12-24T01:00:00Z', admin: false })
    expect(parseUsers('nope')).toEqual([])
  })

  it('filters by email, case-insensitive', () => {
    const users = parseUsers([{ user_email: 'Ann@x.com' }, { user_email: 'bob@y.com' }])
    expect(filterUsers(users, ' ann ').map((u) => u.email)).toEqual(['Ann@x.com'])
    expect(filterUsers(users, '')).toHaveLength(2)
  })

  it('describes how long ago something happened', () => {
    const now = new Date('2026-12-24T12:00:00Z')
    expect(timeAgo(null, now)).toBe('—')
    expect(timeAgo('2026-12-24T08:00:00Z', now)).toBe('today')
    expect(timeAgo('2026-12-23T08:00:00Z', now)).toBe('yesterday')
    expect(timeAgo('2026-12-19T12:00:00Z', now)).toBe('5 days ago')
    expect(timeAgo('garbage', now)).toBe('—')
  })
})
