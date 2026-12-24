import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { appBaseUrl, supabase } from '../../lib/supabase'
import { Alert, AuthShell, Field, SubmitButton } from './AuthShell'
import { MIN_PASSWORD, PRIVACY_NOTE } from '../../auth/constants'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [agree, setAgree] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    setError(null)
    if (password.length < MIN_PASSWORD) return setError(`Use at least ${MIN_PASSWORD} characters for your password.`)
    if (password !== confirm) return setError('The two passwords don’t match.')
    if (!agree) return setError('Please confirm you have read how your data is stored.')
    setBusy(true)
    const { data, error: err } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: appBaseUrl() } })
    setBusy(false)
    if (err) return setError(err.message)
    // With email confirmation on, there is no session yet. (For an email that is already
    // registered, Supabase also returns no session, so we show the same message.)
    if (!data.session) setSentTo(email.trim())
  }

  if (sentTo)
    return (
      <AuthShell title="Check your email">
        <Alert tone="success">
          We sent a confirmation link to <b>{sentTo}</b>. Click it to activate your account, then log in. Open the link in this same browser for the smoothest sign-in.
        </Alert>
        <p className="mt-4 text-sm text-slate-600">Didn’t get it? Check your spam folder, or try logging in to resend it.</p>
        <Link to="/auth/login" className="mt-5 inline-block font-medium text-blue-600 underline">Go to log in</Link>
      </AuthShell>
    )

  return (
    <AuthShell title="Create your account">
      <form onSubmit={submit} className="space-y-4">
        {error && <Alert tone="error">{error}</Alert>}
        <Field label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} />
        <Field label="Password" type="password" autoComplete="new-password" value={password} onChange={setPassword} hint={`At least ${MIN_PASSWORD} characters. A short phrase is easier to remember and harder to guess.`} />
        <Field label="Confirm password" type="password" autoComplete="new-password" value={confirm} onChange={setConfirm} />
        <label className="flex gap-2 text-xs text-slate-600">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5" />
          <span>{PRIVACY_NOTE}</span>
        </label>
        <SubmitButton busy={busy}>Create account</SubmitButton>
      </form>
      <p className="mt-5 text-sm">
        Already have an account? <Link to="/auth/login" className="font-medium text-blue-600 underline">Log in</Link>
      </p>
    </AuthShell>
  )
}
