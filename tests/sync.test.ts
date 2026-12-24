import { beforeEach, describe, expect, it } from 'vitest'
import { decideOnLogin, hasUserData, META_KEY, readMeta, writeMeta } from '../src/lib/sync'
import { DATA_KEYS, initialData, mergeData, pickData } from '../src/store/usePlanStore'

// Minimal localStorage for the Node test environment.
const store = new Map<string, string>()
globalThis.localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
  key: (i: number) => [...store.keys()][i] ?? null,
  get length() {
    return store.size
  },
} as Storage

const ME = 'user-a'
const OTHER = 'user-b'
const T0 = '2026-12-24T06:00:00.000Z'
const T1 = '2026-12-24T07:00:00.000Z'

describe('decideOnLogin', () => {
  it('loads the account when nothing local is pending', () => {
    expect(decideOnLogin({ userId: ME, remote: { updatedAt: T0 }, meta: { owner: ME, dirtyAt: null }, localHasData: true })).toBe('use-remote')
  })

  it('never imports another user’s local data', () => {
    expect(decideOnLogin({ userId: ME, remote: { updatedAt: T0 }, meta: { owner: OTHER, dirtyAt: T1 }, localHasData: true })).toBe('use-remote')
    expect(decideOnLogin({ userId: ME, remote: null, meta: { owner: OTHER, dirtyAt: T1 }, localHasData: true })).toBe('start-fresh')
  })

  it('uploads my own unsaved changes when they are newer than the account', () => {
    expect(decideOnLogin({ userId: ME, remote: { updatedAt: T0 }, meta: { owner: ME, dirtyAt: T1 }, localHasData: true })).toBe('upload-local')
    expect(decideOnLogin({ userId: ME, remote: { updatedAt: T1 }, meta: { owner: ME, dirtyAt: T0 }, localHasData: true })).toBe('use-remote')
    expect(decideOnLogin({ userId: ME, remote: null, meta: { owner: ME, dirtyAt: null }, localHasData: true })).toBe('upload-local')
  })

  it('compares timestamps in different formats correctly', () => {
    // Postgres style (+00:00, microseconds) vs JS ISO (Z, milliseconds): 07:00 local edit is newer than 06:30 remote
    expect(decideOnLogin({ userId: ME, remote: { updatedAt: '2026-12-24 06:30:00.123456+00:00' }, meta: { owner: ME, dirtyAt: T1 }, localHasData: true })).toBe('upload-local')
  })

  it('offers to import data saved before accounts existed', () => {
    expect(decideOnLogin({ userId: ME, remote: null, meta: { owner: null, dirtyAt: null }, localHasData: true })).toBe('offer-import')
    expect(decideOnLogin({ userId: ME, remote: null, meta: { owner: null, dirtyAt: null }, localHasData: false })).toBe('start-fresh')
  })
})

describe('local data helpers', () => {
  beforeEach(() => store.clear())

  it('detects whether the user entered anything', () => {
    expect(hasUserData(initialData())).toBe(false)
    expect(hasUserData({ ...initialData(), amount: 25_000 })).toBe(true)
  })

  it('reads and writes ownership metadata safely', () => {
    expect(readMeta()).toEqual({ owner: null, dirtyAt: null })
    writeMeta({ owner: ME, dirtyAt: T0 })
    expect(readMeta()).toEqual({ owner: ME, dirtyAt: T0 })
    store.set(META_KEY, 'not json')
    expect(readMeta()).toEqual({ owner: null, dirtyAt: null })
  })
})

describe('store data merging', () => {
  it('keeps saved values, fills new fields with defaults and drops unknown ones', () => {
    const merged = mergeData({ amount: 5_000, returns: { sp500: 0.08 }, somethingOld: 1 })
    expect(merged.amount).toBe(5_000)
    expect(merged.returns.sp500).toBe(0.08)
    expect(merged.returns.hysa).toBe(initialData().returns.hysa)
    expect(merged.goals).toEqual([])
    expect('somethingOld' in merged).toBe(false)
    expect(Object.keys(merged).sort()).toEqual([...DATA_KEYS].sort())
  })

  it('handles empty or invalid saved data', () => {
    expect(mergeData(null)).toEqual(initialData())
    expect(mergeData('garbage')).toEqual(initialData())
  })

  it('picks only data fields (no functions)', () => {
    const picked = pickData({ ...initialData(), set: () => {} } as never)
    expect(Object.values(picked).some((v) => typeof v === 'function')).toBe(false)
  })
})
