import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Button, Card, NumberInput, PageHeader, Stat } from '../components/ui'
import { pct, usd } from '../lib/finance'
import { newId, usePlanStore, type BudgetLine } from '../store/usePlanStore'

const KINDS: { kind: BudgetLine['kind']; label: string; ideal: number; color: string }[] = [
  { kind: 'need', label: 'Needs', ideal: 0.5, color: '#0ea5e9' },
  { kind: 'want', label: 'Wants', ideal: 0.3, color: '#f59e0b' },
  { kind: 'saving', label: 'Savings & debt payoff', ideal: 0.2, color: '#16a34a' },
]

export default function Budget() {
  const { budget, monthlyIncome, set } = usePlanStore()
  const update = (id: string, patch: Partial<BudgetLine>) => set({ budget: budget.map((b) => (b.id === id ? { ...b, ...patch } : b)) })

  const totals = Object.fromEntries(KINDS.map((k) => [k.kind, budget.filter((b) => b.kind === k.kind).reduce((s, b) => s + b.amount, 0)]))
  const spent = budget.reduce((s, b) => s + b.amount, 0)
  const unassigned = monthlyIncome - spent
  const canInvest = totals.saving + Math.max(0, unassigned)

  return (
    <div className="space-y-5">
      <PageHeader title="Budget — the 50/30/20 rule" subtitle="Roughly 50% of take-home pay on needs, 30% on wants, and 20% on saving, investing and extra debt payments." />

      <div className="grid gap-5 lg:grid-cols-3">
        <Card title="Monthly budget" className="lg:col-span-2">
          <div className="mb-4 max-w-xs">
            <NumberInput label="Monthly take-home income" prefix="$" value={monthlyIncome} onChange={(v) => set({ monthlyIncome: v })} step={100} />
          </div>
          <div className="space-y-2">
            {budget.map((b) => (
              <div key={b.id} className="grid grid-cols-12 items-center gap-2">
                <input className="col-span-5 rounded-lg border border-slate-300 px-3 py-2 text-sm" value={b.name} onChange={(e) => update(b.id, { name: e.target.value })} />
                <select className="col-span-3 rounded-lg border border-slate-300 px-2 py-2 text-sm" value={b.kind} onChange={(e) => update(b.id, { kind: e.target.value as BudgetLine['kind'] })}>
                  {KINDS.map((k) => <option key={k.kind} value={k.kind}>{k.label}</option>)}
                </select>
                <div className="col-span-3">
                  <NumberInput label="" prefix="$" value={b.amount} onChange={(v) => update(b.id, { amount: v })} step={25} />
                </div>
                <button className="col-span-1 text-rose-500" onClick={() => set({ budget: budget.filter((x) => x.id !== b.id) })} aria-label="Remove">✕</button>
              </div>
            ))}
          </div>
          <div className="mt-3">
            <Button variant="ghost" onClick={() => set({ budget: [...budget, { id: newId(), name: 'New item', amount: 0, kind: 'want' }] })}>+ Add line</Button>
          </div>
        </Card>

        <Card title="How you compare">
          <div className="h-44">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={KINDS.map((k) => ({ name: k.label, value: totals[k.kind], color: k.color }))} dataKey="value" innerRadius={40} outerRadius={70}>
                  {KINDS.map((k) => <Cell key={k.kind} fill={k.color} />)}
                </Pie>
                <Tooltip formatter={(v) => usd(Number(v))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="space-y-2 text-sm">
            {KINDS.map((k) => {
              const share = monthlyIncome ? totals[k.kind] / monthlyIncome : 0
              const off = k.kind === 'saving' ? share < k.ideal : share > k.ideal
              return (
                <li key={k.kind} className="flex justify-between">
                  <span>{k.label}</span>
                  <span className={off ? 'text-rose-600' : 'text-emerald-600'}>
                    {pct(share, 0)} <span className="text-slate-400">/ {pct(k.ideal, 0)} target</span>
                  </span>
                </li>
              )
            })}
          </ul>
          <div className="mt-4 grid gap-3">
            <Stat label="Unassigned each month" value={usd(unassigned)} tone={unassigned < 0 ? 'bad' : 'default'} hint={unassigned < 0 ? 'You are overspending' : 'Give every dollar a job'} />
            <Stat label="Can invest monthly" value={usd(canInvest)} tone="good" />
            <Button onClick={() => set({ monthly: Math.round(canInvest) })}>Use {usd(canInvest)}/mo in my plan</Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
