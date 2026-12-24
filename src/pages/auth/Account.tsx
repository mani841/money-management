import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/context'
import { Button, Card, PageHeader, Stat } from '../../components/ui'
import { downloadText } from '../../lib/exportCsv'
import { pickData, usePlanStore } from '../../store/usePlanStore'
import { PRIVACY_NOTE } from '../../auth/constants'
import { Alert } from './AuthShell'

const SYNC_LABEL = { idle: '—', loading: 'Loading…', saving: 'Saving…', saved: 'All changes saved', error: 'Not saved — check your connection and reload' }

export default function Account() {
  const { session, sync, signOut, deleteAccount } = useAuth()
  const [confirmText, setConfirmText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const user = session?.user

  const exportData = () => {
    const data = { exportedAt: new Date().toISOString(), email: user?.email, plan: pickData(usePlanStore.getState()) }
    downloadText(`money-plan-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 2), 'application/json')
  }

  const remove = async () => {
    setBusy(true)
    setError(null)
    const err = await deleteAccount()
    setBusy(false)
    if (err) setError(`Could not delete the account: ${err}`)
  }

  return (
    <div className="space-y-5">
      <PageHeader title="My account" />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Signed in as" value={<span className="break-all text-base">{user?.email}</span>} />
        <Stat label="Member since" value={user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'} />
        <Stat label="Sync" value={<span className="text-base">{SYNC_LABEL[sync]}</span>} tone={sync === 'error' ? 'bad' : 'default'} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Your data">
          <p className="text-sm text-slate-600">{PRIVACY_NOTE}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="ghost" onClick={exportData}>⤓ Download all my data (JSON)</Button>
            <Link to="/auth/update-password" className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Change password</Link>
            <Button variant="ghost" onClick={() => void signOut()}>Sign out</Button>
          </div>
        </Card>

        <Card title="Delete account" className="border-rose-200">
          <p className="text-sm text-slate-600">Permanently deletes your account and everything saved in it. This can’t be undone — download your data first if you want a copy.</p>
          {error && <div className="mt-3"><Alert tone="error">{error}</Alert></div>}
          <label className="mt-4 block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Type DELETE to confirm</span>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
          </label>
          <button
            disabled={confirmText !== 'DELETE' || busy}
            onClick={() => void remove()}
            className="mt-3 rounded-lg bg-rose-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-40"
          >
            {busy ? 'Deleting…' : 'Delete my account'}
          </button>
        </Card>
      </div>
    </div>
  )
}
