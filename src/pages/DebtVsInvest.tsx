import { useState } from 'react'
import { Badge, Button, Card, NumberInput, PageHeader, Stat } from '../components/ui'
import { payFirst, payoff } from '../lib/debt'
import { formatMonths, pct, usd } from '../lib/finance'
import { newId, usePlanStore, type Debt } from '../store/usePlanStore'
import { Term } from '../components/Term'

const SAMPLE: Debt[] = [
  { id: 'cc', name: 'Credit card', balance: 4000, apr: 0.22, minPayment: 120 },
  { id: 'car', name: 'Car loan', balance: 9000, apr: 0.065, minPayment: 280 },
  { id: 'stu', name: 'Student loan', balance: 15000, apr: 0.045, minPayment: 160 },
]

export default function DebtVsInvest() {
  const { debts, returns, set } = usePlanStore()
  const [extra, setExtra] = useState(300)
  const expected = returns.sp500
  const update = (id: string, patch: Partial<Debt>) => set({ debts: debts.map((d) => (d.id === id ? { ...d, ...patch } : d)) })

  const aval = payoff(debts, extra, 'avalanche')
  const snow = payoff(debts, extra, 'snowball')

  return (
    <div className="space-y-5">
      <PageHeader
        title="Debt vs invest"
        subtitle={<>Paying off a debt is a <b>guaranteed</b> return equal to its interest rate. If a debt costs more than the market is expected to earn ({pct(expected)}), pay it off first.</>}
      />

      <Card title="Your debts">
        {debts.length === 0 && (
          <div className="mb-3 text-sm text-slate-600">
            No debts added. <button className="text-blue-600 underline" onClick={() => set({ debts: SAMPLE })}>Load an example</button>
          </div>
        )}
        <div className="space-y-3">
          {debts.map((d) => {
            const first = payFirst(d.apr, expected)
            const yearly = d.balance * d.apr
            return (
              <div key={d.id} className="grid items-end gap-3 rounded-lg border border-slate-200 p-3 sm:grid-cols-6">
                <label className="text-sm sm:col-span-2">
                  <span className="mb-1 block font-medium text-slate-700">Name</span>
                  <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={d.name} onChange={(e) => update(d.id, { name: e.target.value })} />
                </label>
                <NumberInput label="Balance" prefix="$" value={d.balance} onChange={(v) => update(d.id, { balance: v })} step={100} />
                <NumberInput label="APR" percent value={d.apr} onChange={(v) => update(d.id, { apr: v })} />
                <NumberInput label="Min payment" prefix="$" value={d.minPayment} onChange={(v) => update(d.id, { minPayment: v })} step={10} />
                <div className="flex flex-col items-start gap-1">
                  <Badge tone={first ? 'red' : 'green'}>{first ? 'Pay off first' : 'OK to invest alongside'}</Badge>
                  <span className="text-xs text-slate-500">Costs ~{usd(yearly)}/yr</span>
                  <Button variant="danger" onClick={() => set({ debts: debts.filter((x) => x.id !== d.id) })}>Remove</Button>
                </div>
              </div>
            )
          })}
        </div>
        <div className="mt-3">
          <Button variant="ghost" onClick={() => set({ debts: [...debts, { id: newId(), name: 'New debt', balance: 1000, apr: 0.2, minPayment: 50 }] })}>
            + Add debt
          </Button>
        </div>
      </Card>

      {debts.length > 0 && (
        <Card title="Avalanche vs snowball payoff">
          <div className="mb-4 max-w-xs">
            <NumberInput label="Extra paid each month (above minimums)" prefix="$" value={extra} onChange={setExtra} step={50} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-4">
              <div className="font-semibold"><Term id="avalanche">Avalanche</Term> — highest interest first</div>
              <p className="mb-3 text-xs text-slate-500">Mathematically cheapest.</p>
              <div className="grid grid-cols-2 gap-3">
                <Stat label="Debt-free in" value={formatMonths(aval.months)} />
                <Stat label="Total interest" value={usd(aval.totalInterest)} tone="good" />
              </div>
              <div className="mt-2 text-xs text-slate-500">Order: {aval.order.join(' → ')}</div>
            </div>
            <div className="rounded-lg border border-slate-200 p-4">
              <div className="font-semibold"><Term id="snowball">Snowball</Term> — smallest balance first</div>
              <p className="mb-3 text-xs text-slate-500">Quick wins keep you motivated.</p>
              <div className="grid grid-cols-2 gap-3">
                <Stat label="Debt-free in" value={formatMonths(snow.months)} />
                <Stat label="Total interest" value={usd(snow.totalInterest)} />
              </div>
              <div className="mt-2 text-xs text-slate-500">Order: {snow.order.join(' → ')}</div>
            </div>
          </div>
          <p className="mt-3 text-sm text-slate-600">
            Avalanche saves <b>{usd(Math.max(0, snow.totalInterest - aval.totalInterest))}</b> in interest. Pick the one you will actually stick with.
          </p>
        </Card>
      )}
    </div>
  )
}
