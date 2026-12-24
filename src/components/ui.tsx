import type { ReactNode } from 'react'

export function Card({ title, children, className = '' }: { title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
      {title && <h2 className="mb-3 text-lg font-semibold text-slate-900">{title}</h2>}
      {children}
    </section>
  )
}

export function PageHeader({ title, subtitle }: { title: string; subtitle?: ReactNode }) {
  return (
    <header className="mb-5">
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      {subtitle && <p className="mt-1 text-slate-600">{subtitle}</p>}
    </header>
  )
}

interface NumberInputProps {
  label: ReactNode
  value: number
  onChange: (v: number) => void
  prefix?: string
  suffix?: string
  step?: number
  min?: number
  max?: number
  /** Show and edit as a percentage while storing a decimal. */
  percent?: boolean
}

export function NumberInput({ label, value, onChange, prefix, suffix, step, min, max, percent }: NumberInputProps) {
  const shown = percent ? +(value * 100).toFixed(3) : value
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-slate-700">{label}</span>
      <div className="flex items-center rounded-lg border border-slate-300 bg-white focus-within:ring-2 focus-within:ring-blue-500">
        {prefix && <span className="pl-3 text-slate-500">{prefix}</span>}
        <input
          type="number"
          className="w-full rounded-lg bg-transparent px-3 py-2 outline-none"
          value={Number.isFinite(shown) ? shown : 0}
          step={step ?? (percent ? 0.1 : 1)}
          min={min}
          max={max}
          onChange={(e) => {
            const n = parseFloat(e.target.value)
            onChange(Number.isFinite(n) ? (percent ? n / 100 : n) : 0)
          }}
        />
        {(suffix || percent) && <span className="pr-3 text-slate-500">{suffix ?? '%'}</span>}
      </div>
    </label>
  )
}

export function Stat({ label, value, tone = 'default', hint }: { label: ReactNode; value: ReactNode; tone?: 'default' | 'good' | 'bad'; hint?: ReactNode }) {
  const color = tone === 'good' ? 'text-emerald-600' : tone === 'bad' ? 'text-rose-600' : 'text-slate-900'
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
      <div className={`text-xl font-semibold tabular-nums ${color}`}>{value}</div>
      {hint && <div className="mt-0.5 text-xs text-slate-500">{hint}</div>}
    </div>
  )
}

export function Badge({ children, tone = 'slate' }: { children: ReactNode; tone?: 'slate' | 'green' | 'red' | 'amber' | 'blue' }) {
  const tones = {
    slate: 'bg-slate-100 text-slate-700',
    green: 'bg-emerald-100 text-emerald-700',
    red: 'bg-rose-100 text-rose-700',
    amber: 'bg-amber-100 text-amber-800',
    blue: 'bg-blue-100 text-blue-700',
  }
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>
}

export function Button({ children, onClick, variant = 'primary', type = 'button' }: { children: ReactNode; onClick?: () => void; variant?: 'primary' | 'ghost' | 'danger'; type?: 'button' | 'submit' }) {
  const v = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    ghost: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
    danger: 'text-rose-600 hover:bg-rose-50',
  }
  return (
    <button type={type} onClick={onClick} className={`rounded-lg px-3 py-1.5 text-sm font-medium ${v[variant]}`}>
      {children}
    </button>
  )
}

export function Progress({ value, tone = 'blue' }: { value: number; tone?: 'blue' | 'green' | 'amber' }) {
  const c = { blue: 'bg-blue-600', green: 'bg-emerald-500', amber: 'bg-amber-500' }[tone]
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
      <div className={`h-full ${c}`} style={{ width: `${Math.min(100, Math.max(0, value * 100))}%` }} />
    </div>
  )
}

export function Disclaimer() {
  return (
    <footer className="mt-10 border-t border-slate-200 py-6 text-center text-xs text-slate-500">
      Educational tool only — not financial, tax, or legal advice. Returns are assumptions, not guarantees. Past performance does not predict future results.
    </footer>
  )
}
