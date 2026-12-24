import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/context'
import { appBaseUrl, supabase } from '../../lib/supabase'
import { Alert, AuthShell, Field, SubmitButton } from './AuthShell'

export default function Login() {
  const { notice, clearNotice } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [unconfirmed, setUnconfirmed] = useState(false)
  const [info, setInfo] = useState<string | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    setBusy(true)
    setError(null)
    setInfo(null)
    clearNotice()
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (!err) return // the auth listener takes it from here
    if (/confirm/i.test(err.message)) {
      setUnconfirmed(true)
      setError('Please confirm your email address first — check your inbox for the link we sent.')
    } else if (/invalid login credentials/i.test(err.message)) {
      setError('Email or password is incorrect.')
    } else {
      setError(err.message)
    }
  }

  const resend = async () => {
    if (!supabase) return
    const { error: err } = await supabase.auth.resend({ type: 'signup', email: email.trim(), options: { emailRedirectTo: appBaseUrl() } })
    setInfo(err ? err.message : 'Confirmation email sent again. Check your inbox (and spam folder).')
  }

  return (
    <AuthShell title="Log in">
      <form onSubmit={submit} className="space-y-4">
        {notice && <Alert tone="info">{notice}</Alert>}
        {error && <Alert tone="error">{error}</Alert>}
        {info && <Alert tone="success">{info}</Alert>}
        <Field label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} />
        <Field label="Password" type="password" autoComplete="current-password" value={password} onChange={setPassword} />
        <SubmitButton busy={busy}>Log in</SubmitButton>
        {unconfirmed && (
          <button type="button" onClick={() => void resend()} className="w-full text-sm text-blue-600 underline">
            Resend confirmation email
          </button>
        )}
      </form>
      <div className="mt-5 flex justify-between text-sm">
        <Link to="/auth/forgot" className="text-blue-600 underline">Forgot password?</Link>
        <span>
          New here? <Link to="/auth/register" className="font-medium text-blue-600 underline">Create an account</Link>
        </span>
      </div>
    </AuthShell>
  )
}
