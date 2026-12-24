import { useState } from 'react'
import { Card, NumberInput, PageHeader, Progress, Stat } from '../components/ui'
import { usd } from '../lib/finance'
import { usePlanStore } from '../store/usePlanStore'
import { Term } from '../components/Term'

export default function EmergencyFund() {
  const { amount, monthlyExpenses, set } = usePlanStore()
  const [months, setMonths] = useState(6)
  const [alreadySaved, setAlreadySaved] = useState(0)

  const target = monthlyExpenses * months
  const stillNeeded = Math.max(0, target - alreadySaved)
  const fromTenK = Math.min(amount, stillNeeded)
  const toInvest = amount - fromTenK

  return (
    <div className="space-y-5">
      <PageHeader title="Emergency fund check" subtitle="Before investing, keep enough cash to cover surprises — a job loss, car repair, or medical bill — so you never have to sell investments at a bad time." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Your numbers">
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberInput label="Monthly essential expenses" prefix="$" value={monthlyExpenses} onChange={(v) => set({ monthlyExpenses: v })} step={100} />
            <NumberInput label="Already in savings" prefix="$" value={alreadySaved} onChange={setAlreadySaved} step={500} />
            <NumberInput label="Money to plan with" prefix="$" value={amount} onChange={(v) => set({ amount: v })} step={500} />
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">Months of cover: {months}</span>
              <input type="range" min={3} max={12} value={months} onChange={(e) => setMonths(+e.target.value)} className="w-full" />
              <span className="text-xs text-slate-500">3 if income is stable and dual-earner; 6–12 if self-employed or single income.</span>
            </label>
          </div>
        </Card>
        <Card title="Result">
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Emergency fund target" value={usd(target)} />
            <Stat label="Still needed" value={usd(stillNeeded)} tone={stillNeeded ? 'bad' : 'good'} />
            <Stat label="Keep in high-yield savings" value={usd(fromTenK)} hint="from your money to plan with" />
            <Stat label="Free to invest" value={usd(toInvest)} tone="good" />
          </div>
          <div className="mt-4">
            <div className="mb-1 flex justify-between text-xs text-slate-500">
              <span>Fund progress (after this plan)</span>
              <span>{Math.round(((alreadySaved + fromTenK) / (target || 1)) * 100)}%</span>
            </div>
            <Progress value={(alreadySaved + fromTenK) / (target || 1)} tone="green" />
          </div>
          <p className="mt-4 text-sm text-slate-600">
            Tip: keep it in a separate <Term id="hysa">high-yield savings account</Term> or money-market fund (~4%) — safe, instantly available, and still earning.
          </p>
        </Card>
      </div>
    </div>
  )
}
