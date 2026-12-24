import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Card, NumberInput, PageHeader } from '../components/ui'
import { TAX_TIPS, TIP_CATEGORIES, type TipCategory } from '../data/taxTips'
import { pct, usd } from '../lib/finance'
import { marginalRate, taxableIncome } from '../lib/tax'
import { usePlanStore, type TaxProfile } from '../store/usePlanStore'
import { Term } from '../components/Term'

const FLAGS: { key: keyof TaxProfile; label: string }[] = [
  { key: 'employerMatch', label: 'My employer offers a 401(k) match' },
  { key: 'hdhp', label: 'I have a high-deductible health plan' },
  { key: 'kids', label: 'I have children / dependents' },
  { key: 'investsTaxable', label: 'I invest in a taxable brokerage account' },
  { key: 'charity', label: 'I give to charity' },
  { key: 'homeowner', label: 'I own a home with a mortgage' },
  { key: 'studentLoans', label: 'I pay student loans' },
  { key: 'selfEmployed', label: 'I am self-employed / have side income' },
  { key: 'age50', label: 'I am 50 or older' },
]

export default function TaxTips() {
  const { taxProfile, filingStatus, grossIncome, set } = usePlanStore()
  const [showAll, setShowAll] = useState(false)
  const [category, setCategory] = useState<TipCategory | 'All'>('All')
  const marginal = marginalRate(taxableIncome(grossIncome, filingStatus), filingStatus)

  const tips = TAX_TIPS.filter((t) => (showAll || !t.appliesIf || t.appliesIf(taxProfile)) && (category === 'All' || t.category === category))
  const totalEst = tips.reduce((s, t) => s + (t.estimate?.({ profile: taxProfile, marginal }) ?? 0), 0)

  return (
    <div className="space-y-5">
      <PageHeader
        title="Legal ways to pay less tax"
        subtitle="Tax avoidance (using the rules as intended) is legal; tax evasion (hiding income) is not. This page covers only the legal kind. Not tax advice — confirm with IRS.gov or a CPA."
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <Card title="About you" className="lg:self-start">
          <div className="mb-4 grid grid-cols-2 gap-3">
            <NumberInput label="Gross income / yr" prefix="$" value={grossIncome} onChange={(v) => set({ grossIncome: v })} step={1000} />
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">Filing status</span>
              <select className="w-full rounded-lg border border-slate-300 px-2 py-2" value={filingStatus} onChange={(e) => set({ filingStatus: e.target.value as 'single' | 'mfj' })}>
                <option value="single">Single</option>
                <option value="mfj">Married filing jointly</option>
              </select>
            </label>
          </div>
          <div className="space-y-2">
            {FLAGS.map((f) => (
              <label key={f.key} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={taxProfile[f.key]} onChange={(e) => set({ taxProfile: { ...taxProfile, [f.key]: e.target.checked } })} />
                {f.label}
              </label>
            ))}
          </div>
          <div className="mt-4 rounded-lg bg-slate-50 p-3 text-sm">
            Your federal <Term id="marginal-rate">marginal rate</Term>: <b>{pct(marginal, 0)}</b>
            <div className="text-xs text-slate-500">Each $1 of deduction saves about {Math.round(marginal * 100)}¢.</div>
          </div>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            {(['All', ...TIP_CATEGORIES] as const).map((c) => (
              <button key={c} onClick={() => setCategory(c)} className={`rounded-full px-3 py-1 text-sm ${category === c ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'}`}>
                {c}
              </button>
            ))}
            <label className="ml-auto flex items-center gap-2 text-sm text-slate-600">
              <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} /> Show tips that don't match my profile
            </label>
          </div>

          {totalEst > 0 && (
            <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">
              The tips below with an estimate could save roughly <b>{usd(totalEst)}/yr</b> in federal tax if you used all of them fully (rough, before limits and phase-outs).
            </div>
          )}

          <div className="grid gap-3 md:grid-cols-2">
            {tips.map((t) => {
              const est = t.estimate?.({ profile: taxProfile, marginal })
              return (
                <Card key={t.id}>
                  <div className="mb-1 flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">{t.title}</h3>
                    <Badge>{t.category}</Badge>
                  </div>
                  <p className="text-sm text-slate-600">{t.body}</p>
                  <div className="mt-2 flex items-center justify-between text-sm">
                    {est ? <span className="text-emerald-700">≈ {usd(est)}/yr saved</span> : <span />}
                    {t.link && <Link to={t.link} className="text-blue-600 underline">Try it →</Link>}
                  </div>
                </Card>
              )
            })}
          </div>
          {tips.length === 0 && <p className="text-sm text-slate-500">No tips in this category match your profile.</p>}
        </div>
      </div>
    </div>
  )
}
