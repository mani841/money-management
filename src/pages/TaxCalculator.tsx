import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, NumberInput, PageHeader, Stat } from '../components/ui'
import { CURRENT_TAX_YEAR as T } from '../data/tax/2026'
import { pct, usd } from '../lib/finance'
import { capitalGainsTax, effectiveRate, federalTax, marginalRate, taxableIncome } from '../lib/tax'
import { usePlanStore } from '../store/usePlanStore'
import { Term } from '../components/Term'

export default function TaxCalculator() {
  const { grossIncome, filingStatus, taxProfile, set } = usePlanStore()
  const [k401, setK401] = useState(T.limits.k401)
  const [ira, setIra] = useState(T.limits.ira)
  const [hsa, setHsa] = useState(taxProfile.hdhp ? T.limits.hsaSelf : 0)

  const baseTaxable = taxableIncome(grossIncome, filingStatus)
  const baseTax = federalTax(baseTaxable, filingStatus)
  const preTax = k401 + ira + hsa
  const newTaxable = taxableIncome(grossIncome, filingStatus, preTax)
  const newTax = federalTax(newTaxable, filingStatus)

  const chart = [
    { name: 'Before', 'Federal tax': baseTax, 'Take-home + savings': grossIncome - baseTax },
    { name: 'After maxing accounts', 'Federal tax': newTax, 'Take-home + savings': grossIncome - newTax },
  ]

  return (
    <div className="space-y-5">
      <PageHeader title={`Tax calculator (${T.year})`} subtitle="Federal income tax only, standard deduction, simplified. State tax, FICA, credits and phase-outs are not included." />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Your income">
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberInput label="Gross income / yr" prefix="$" value={grossIncome} onChange={(v) => set({ grossIncome: v })} step={1000} />
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">Filing status</span>
              <select className="w-full rounded-lg border border-slate-300 px-2 py-2" value={filingStatus} onChange={(e) => set({ filingStatus: e.target.value as 'single' | 'mfj' })}>
                <option value="single">Single</option>
                <option value="mfj">Married filing jointly</option>
              </select>
            </label>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <Stat label="Taxable income" value={usd(baseTaxable)} hint={`after ${usd(T.standardDeduction[filingStatus])} std. deduction`} />
            <Stat label="Federal tax" value={usd(baseTax)} />
            <Stat label={<><Term id="marginal-rate">Marginal</Term> / <Term id="effective-rate">effective</Term></>} value={pct(marginalRate(baseTaxable, filingStatus), 0)} hint={`marginal · ${pct(effectiveRate(baseTax, grossIncome))} effective`} />
          </div>
        </Card>

        <Card title="Pre-tax contributions">
          <div className="grid gap-4 sm:grid-cols-3">
            <NumberInput label={`401(k) (max ${usd(T.limits.k401)})`} prefix="$" value={k401} onChange={(v) => setK401(Math.min(v, T.limits.k401 + (taxProfile.age50 ? T.limits.k401CatchUp50 : 0)))} step={500} />
            <NumberInput label={`Trad. IRA (max ${usd(T.limits.ira)})`} prefix="$" value={ira} onChange={(v) => setIra(Math.min(v, T.limits.ira + (taxProfile.age50 ? T.limits.iraCatchUp50 : 0)))} step={500} />
            <NumberInput label={`HSA (max ${usd(T.limits.hsaFamily)})`} prefix="$" value={hsa} onChange={(v) => setHsa(Math.min(v, T.limits.hsaFamily))} step={100} />
          </div>
          <p className="mt-2 text-xs text-slate-500">IRA deductibility depends on income and workplace-plan coverage. HSA requires a high-deductible health plan.</p>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <Stat label="New federal tax" value={usd(newTax)} />
            <Stat label="Tax saved this year" value={usd(baseTax - newTax)} tone="good" />
            <Stat label="Real cost of saving" value={usd(preTax - (baseTax - newTax))} hint={`to put away ${usd(preTax)}`} />
          </div>
        </Card>
      </div>

      <Card title="Before vs after">
        <div className="h-64">
          <ResponsiveContainer>
            <BarChart data={chart} layout="vertical" margin={{ left: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
              <YAxis type="category" dataKey="name" width={150} />
              <Tooltip formatter={(v) => usd(Number(v))} />
              <Legend />
              <Bar dataKey="Federal tax" stackId="a" fill="#e11d48" />
              <Bar dataKey="Take-home + savings" stackId="a" fill="#16a34a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <CapitalGains />
        <CharityCompare />
      </div>
      <p className="text-xs text-slate-400">
        Figures: IRS {T.year} inflation adjustments. Sources: {T.sources.map((s, i) => <a key={s} href={s} target="_blank" rel="noreferrer" className="underline">[{i + 1}] </a>)}
      </p>
    </div>
  )
}

function CapitalGains() {
  const { grossIncome, filingStatus } = usePlanStore()
  const [gain, setGain] = useState(5_000)
  const [days, setDays] = useState(300)
  const other = taxableIncome(grossIncome, filingStatus)
  const now = capitalGainsTax(gain, days, other, filingStatus)
  const longTerm = capitalGainsTax(gain, 366, other, filingStatus)
  const wait = Math.max(0, 366 - days)

  return (
    <Card title={<>Sell now or wait? (<Term id="long-term">capital gains</Term>)</>}>
      <div className="grid grid-cols-2 gap-3">
        <NumberInput label="Gain on the sale" prefix="$" value={gain} onChange={setGain} step={500} />
        <NumberInput label="Days held so far" value={days} onChange={(v) => setDays(Math.max(0, Math.round(v)))} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Stat label={days > 365 ? 'Tax (long-term)' : 'Tax if sold now (short-term)'} value={usd(now)} tone={days > 365 ? 'good' : 'bad'} />
        <Stat label="Tax if held > 1 year" value={usd(longTerm)} tone="good" />
      </div>
      {wait > 0 && now > longTerm && (
        <p className="mt-3 text-sm text-slate-700">
          Waiting <b>{wait} more days</b> saves about <b>{usd(now - longTerm)}</b>.
        </p>
      )}
    </Card>
  )
}

function CharityCompare() {
  const { grossIncome, filingStatus } = usePlanStore()
  const [value, setValue] = useState(5_000)
  const [basis, setBasis] = useState(2_000)
  const other = taxableIncome(grossIncome, filingStatus)
  const cgAvoided = capitalGainsTax(Math.max(0, value - basis), 366, other, filingStatus)

  return (
    <Card title="Give stock instead of cash">
      <p className="mb-3 text-sm text-slate-600">You want to give {usd(value)} to charity and own shares (held over a year) bought for less.</p>
      <div className="grid grid-cols-2 gap-3">
        <NumberInput label="Market value to give" prefix="$" value={value} onChange={setValue} step={500} />
        <NumberInput label="What you paid (basis)" prefix="$" value={basis} onChange={setBasis} step={500} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Stat label="Sell, then give cash" value={usd(cgAvoided)} tone="bad" hint="capital-gains tax you pay" />
        <Stat label="Give the shares directly" value={usd(0)} tone="good" hint="no capital-gains tax" />
      </div>
      <p className="mt-3 text-sm text-slate-700">
        Same gift, <b>{usd(cgAvoided)}</b> less tax. If you itemize, both ways deduct the full {usd(value)}.
      </p>
    </Card>
  )
}
