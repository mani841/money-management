import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, PageHeader } from '../../components/ui'
import { supabase } from '../../lib/supabase'
import { Alert, Field, SubmitButton } from './AuthShell'
import { MIN_PASSWORD } from '../../auth/constants'

export default function UpdatePassword() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    setError(null)
    if (password.length < MIN_PASSWORD) return setError(`Use at least ${MIN_PASSWORD} characters.`)
    if (password !== confirm) return setError('The two passwords don’t match.')
    setBusy(true)
    const { error: err } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (err) setError(err.message)
    else setDone(true)
  }

  return (
    <div className="max-w-md space-y-5">
      <PageHeader title="Choose a new password" />
      <Card>
        {done ? (
          <div className="space-y-4">
            <Alert tone="success">Your password has been updated.</Alert>
            <button className="text-sm font-medium text-blue-600 underline" onClick={() => navigate('/')}>Continue to the app</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            {error && <Alert tone="error">{error}</Alert>}
            <Field label="New password" type="password" autoComplete="new-password" value={password} onChange={setPassword} hint={`At least ${MIN_PASSWORD} characters.`} />
            <Field label="Confirm new password" type="password" autoComplete="new-password" value={confirm} onChange={setConfirm} />
            <SubmitButton busy={busy}>Update password</SubmitButton>
          </form>
        )}
      </Card>
    </div>
  )
}
