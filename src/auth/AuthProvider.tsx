import type { Session } from '@supabase/supabase-js'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Button } from '../components/ui'
import { supabase } from '../lib/supabase'
import { decideOnLogin, hasUserData, readMeta, writeMeta } from '../lib/sync'
import { initialData, mergeData, pickData, usePlanStore } from '../store/usePlanStore'
import { AuthContext, type AuthState, type SyncStatus } from './context'

const SAVE_DELAY_MS = 1500

/** Wipe this browser's copy of the plan (on sign-out) so the next person can't see it. */
function clearLocalData() {
  usePlanStore.setState(initialData())
  writeMeta({ owner: null, dirtyAt: null })
  localStorage.removeItem('av:key')
}

/** After an email link (confirm / reset password) brings the user back: route and tidy the URL. */
function handleEmailReturn(): string | null {
  const params = new URLSearchParams(window.location.search)
  if (![...params.keys()].length) return null
  let notice: string | null = null
  if (params.get('error_description')) {
    notice = `${params.get('error_description')}. If you just confirmed your email, please log in.`
  } else if (params.has('reset')) {
    window.location.hash = '#/auth/update-password'
  }
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.hash}`)
  return notice
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(Boolean(supabase))
  const [sync, setSync] = useState<SyncStatus>('idle')
  const [notice, setNotice] = useState<string | null>(null)
  const [importOffer, setImportOffer] = useState(false)
  const [adminCheck, setAdminCheck] = useState<{ uid: string; admin: boolean } | null>(null)
  const ready = useRef(false) // true once the account's data is loaded; only then are changes saved
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const userId = session?.user.id ?? null
  const isAdmin = !userId ? false : adminCheck?.uid === userId ? adminCheck.admin : null

  // --- session lifecycle ---------------------------------------------------
  useEffect(() => {
    const client = supabase
    if (!client) return
    client.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setNotice(handleEmailReturn())
      setLoading(false)
    })
    const { data: sub } = client.auth.onAuthStateChange((event, s) => {
      setSession(s)
      if (event === 'PASSWORD_RECOVERY') window.location.hash = '#/auth/update-password'
      if (event === 'SIGNED_OUT') {
        ready.current = false
        clearLocalData()
        setSync('idle')
      }
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  // --- admin check (the database decides; see supabase/admin.sql) ----------
  useEffect(() => {
    const client = supabase
    if (!client || !userId) return
    let cancelled = false
    client.rpc('is_admin').then(({ data, error }) => {
      // If admin.sql hasn't been run, the function doesn't exist: treat as "not an admin".
      if (!cancelled) setAdminCheck({ uid: userId, admin: !error && data === true })
    })
    return () => {
      cancelled = true
    }
  }, [userId])

  // --- saving ----------------------------------------------------------------
  const save = useCallback(async (uid: string) => {
    const client = supabase
    if (!client) return
    const startedAt = Date.now()
    setSync('saving')
    const { error } = await client
      .from('user_data')
      .upsert({ user_id: uid, data: pickData(usePlanStore.getState()), updated_at: new Date().toISOString() })
    if (error) {
      setSync('error')
      return
    }
    const meta = readMeta()
    // Only clear the "unsaved" flag if nothing changed while this save was in flight.
    if (meta.owner === uid && (!meta.dirtyAt || Date.parse(meta.dirtyAt) <= startedAt)) writeMeta({ owner: uid, dirtyAt: null })
    setSync('saved')
  }, [])

  // --- load the account's data when someone signs in ------------------------
  useEffect(() => {
    const client = supabase
    if (!client || !userId) return
    let cancelled = false
    ready.current = false
    ;(async () => {
      setSync('loading')
      const { data, error } = await client.from('user_data').select('data, updated_at').eq('user_id', userId).maybeSingle()
      if (cancelled) return
      const meta = readMeta()
      if (error) {
        // Don't start saving: we might overwrite the account with stale local data.
        // And never show someone else's data that happens to be in this browser.
        if (meta.owner !== userId) clearLocalData()
        setSync('error')
        return
      }
      const decision = decideOnLogin({
        userId,
        remote: data ? { updatedAt: data.updated_at as string } : null,
        meta,
        localHasData: hasUserData(usePlanStore.getState()),
      })
      if (decision === 'offer-import') {
        setImportOffer(true)
        setSync('idle')
        return
      }
      if (decision === 'use-remote') usePlanStore.setState(mergeData(data!.data))
      if (decision === 'start-fresh') usePlanStore.setState(initialData())
      writeMeta({ owner: userId, dirtyAt: decision === 'upload-local' ? (meta.dirtyAt ?? new Date().toISOString()) : null })
      ready.current = true
      if (decision === 'use-remote') setSync('saved')
      else await save(userId)
    })()
    return () => {
      cancelled = true
    }
  }, [userId, save])

  // --- save changes a moment after the user stops editing -------------------
  useEffect(() => {
    if (!supabase || !userId) return
    const flush = () => {
      if (!timer.current) return
      clearTimeout(timer.current)
      timer.current = undefined
      void save(userId)
    }
    const unsub = usePlanStore.subscribe(() => {
      if (!ready.current) return
      writeMeta({ owner: userId, dirtyAt: new Date().toISOString() })
      setSync('saving')
      clearTimeout(timer.current)
      timer.current = setTimeout(() => {
        timer.current = undefined
        void save(userId)
      }, SAVE_DELAY_MS)
    })
    const onHide = () => {
      if (document.visibilityState === 'hidden') flush()
    }
    document.addEventListener('visibilitychange', onHide)
    return () => {
      clearTimeout(timer.current)
      timer.current = undefined
      unsub()
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [userId, save])

  // --- actions ---------------------------------------------------------------
  const signOut = useCallback(async () => {
    const client = supabase
    if (!client) return
    if (userId && timer.current) {
      clearTimeout(timer.current)
      timer.current = undefined
      await save(userId) // don't lose the last few seconds of edits
    }
    ready.current = false
    await client.auth.signOut()
    clearLocalData()
  }, [userId, save])

  const deleteAccount = useCallback(async () => {
    const client = supabase
    if (!client) return 'Accounts are not configured.'
    ready.current = false
    clearTimeout(timer.current)
    const { error } = await client.rpc('delete_my_account')
    if (error) {
      ready.current = true
      return error.message
    }
    await client.auth.signOut({ scope: 'local' })
    clearLocalData()
    return null
  }, [])

  const answerImport = async (importIt: boolean) => {
    if (!userId) return
    if (!importIt) usePlanStore.setState(initialData())
    writeMeta({ owner: userId, dirtyAt: null })
    setImportOffer(false)
    ready.current = true
    await save(userId)
  }

  const value = useMemo<AuthState>(
    () => ({ session, loading, sync, isAdmin, notice, clearNotice: () => setNotice(null), signOut, deleteAccount }),
    [session, loading, sync, isAdmin, notice, signOut, deleteAccount],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
      {importOffer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true" aria-labelledby="import-title">
          <div className="max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 id="import-title" className="text-lg font-semibold">Import data from this browser?</h2>
            <p className="mt-2 text-sm text-slate-600">
              This browser has a plan saved from before accounts existed (budget, goals, holdings…). Do you want to copy it into your account? Only choose import if this data is yours.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => void answerImport(false)}>Start fresh</Button>
              <Button onClick={() => void answerImport(true)}>Import it</Button>
            </div>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  )
}
