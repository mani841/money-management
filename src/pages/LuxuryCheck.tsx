import { useState } from 'react'
import { Card, NumberInput, PageHeader, Stat } from '../components/ui'
import { instrumentById } from '../data/instruments'
import { capitalNeeded } from '../lib/cashflow'
import { formatMonths, futureValue, monthsToGoal, pct, usd } from '../lib/finance'
import { usePlanStore } from '../store/usePlanStore'

export default function LuxuryCheck() {
  const { amount, monthly, returns } = usePlanStore()
  const [name, setName] = useState('New car')
  const [monthlyCost, setMonthlyCost] = useState(400)
  const [price, setPrice] = useState(3_000)
  const [yieldRate, setYieldRate] = useState(instrumentById('dividend').yield)
  const growth = returns.sp500

  const capital = capitalNeeded(monthlyCost, yieldRate)
  const months = monthsToGoal(capital, amount, monthly, growth)

  return (
    <div className="space-y-5">
      <PageHeader title="Luxury check" subtitle="Buy assets first, and let the income from them pay for the extras. Before a big want, see what it really costs." />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="A recurring cost (car payment, subscription, bigger apartment)">
          <div className="grid grid-cols-3 gap-3">
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">What</span>
              <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <NumberInput label="Monthly cost" prefix="$" value={monthlyCost} onChange={setMonthlyCost} step={25} />
            <NumberInput label="Investment yield" percent value={yieldRate} onChange={setYieldRate} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Stat label="Capital needed" value={usd(capital)} hint={`so ${pct(yieldRate)} income pays ${usd(monthlyCost)}/mo`} />
            <Stat label="Time to build it" value={formatMonths(months)} tone="good" hint={`from ${usd(amount)} + ${usd(monthly)}/mo at ${pct(growth)}`} />
          </div>
          <p className="mt-3 text-sm text-slate-700">
            Once you have <b>{usd(capital)}</b> invested, the <b>{name.toLowerCase()}</b> pays for itself forever — and you still own the asset.
          </p>
        </Card>

        <Card title="A one-time purchase">
          <div className="max-w-[12rem]">
            <NumberInput label="Price" prefix="$" value={price} onChange={setPrice} step={100} />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {[10, 20, 30].map((y) => (
              <Stat key={y} label={`If invested ${y} yrs`} value={usd(futureValue(price, growth, y))} />
            ))}
          </div>
          <p className="mt-3 text-sm text-slate-700">
            That is the real price of spending {usd(price)} today. Not a reason never to enjoy money — just decide on purpose.
          </p>
          <div className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            <b>Try the 30-day rule:</b> write it down with today's date. If you still want it in 30 days and it fits your budget's “wants”, buy it guilt-free.
          </div>
        </Card>
      </div>
    </div>
  )
}
