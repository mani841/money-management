import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { appBaseUrl, supabase } from '../../lib/supabase'
import { Alert, AuthShell, Field, SubmitButton } from './AuthShell'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    setBusy(true)
    setError(null)
    // `?reset=1` tells the app to open the "choose a new password" page on return.
    const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${appBaseUrl()}?reset=1` })
    setBusy(false)
    if (err) setError(err.message)
    else setSent(true)
  }

  return (
    <AuthShell title="Reset your password">
      {sent ? (
        <Alert tone="success">If an account exists for <b>{email.trim()}</b>, we’ve sent a link to reset the password. Open it in this browser.</Alert>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {error && <Alert tone="error">{error}</Alert>}
          <Field label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} />
          <SubmitButton busy={busy}>Send reset link</SubmitButton>
        </form>
      )}
      <Link to="/auth/login" className="mt-5 inline-block text-sm text-blue-600 underline">Back to log in</Link>
    </AuthShell>
  )
}
