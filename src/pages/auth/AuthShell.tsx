import type { ReactNode } from 'react'

/** Two-column layout for the signed-out screens: what the app does + the form. */
export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-xl md:grid-cols-2">
        <div className="bg-gradient-to-br from-blue-700 to-indigo-700 p-8 text-white">
          <div className="text-2xl font-bold">$10k → More</div>
          <p className="mt-3 text-blue-100">A step-by-step planner to grow your money.</p>
          <ul className="mt-6 space-y-2 text-sm text-blue-50">
            <li>✓ Emergency fund, debt and budget check-up</li>
            <li>✓ See how $10,000 could grow — with real market history</li>
            <li>✓ Goals, portfolio and net worth tracked over time</li>
            <li>✓ Legal tax-saving tips and a tax calculator</li>
            <li>✓ Your data saved to your account, on any device</li>
          </ul>
          <p className="mt-8 text-xs text-blue-200">Educational tool only — not financial, tax, or legal advice.</p>
        </div>
        <div className="p-8">
          <h1 className="mb-5 text-2xl font-bold text-slate-900">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  )
}

export function Field({ label, type = 'text', value, onChange, autoComplete, hint }: { label: string; type?: string; value: string; onChange: (v: string) => void; autoComplete?: string; hint?: string }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-slate-700">{label}</span>
      <input
        type={type}
        required
        autoComplete={autoComplete}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  )
}

export function Alert({ tone, children }: { tone: 'error' | 'success' | 'info'; children: ReactNode }) {
  const c = { error: 'bg-rose-50 text-rose-800 border-rose-200', success: 'bg-emerald-50 text-emerald-800 border-emerald-200', info: 'bg-blue-50 text-blue-800 border-blue-200' }[tone]
  return <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-lg border p-3 text-sm ${c}`}>{children}</div>
}

export function SubmitButton({ busy, children }: { busy: boolean; children: ReactNode }) {
  return (
    <button type="submit" disabled={busy} className="w-full rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-60">
      {busy ? 'Please wait…' : children}
    </button>
  )
}
