import { Badge, Button, Card, NumberInput, PageHeader, Progress } from '../components/ui'
import { requiredMonthly, totalValue, usd } from '../lib/finance'
import { newId, usePlanStore, type Goal } from '../store/usePlanStore'
import { downloadCsv, round2 } from '../lib/exportCsv'

const NOW = new Date()

function monthsUntil(ym: string): number {
  const [y, m] = ym.split('-').map(Number)
  return Math.max(0, (y - NOW.getFullYear()) * 12 + (m - 1 - NOW.getMonth()))
}

export default function Goals() {
  const { goals, returns, set } = usePlanStore()
  const rate = returns.bonds // goals often have fixed dates → assume a moderate return
  const update = (id: string, patch: Partial<Goal>) => set({ goals: goals.map((g) => (g.id === id ? { ...g, ...patch } : g)) })
  const nextYear = `${NOW.getFullYear() + 3}-06`

  return (
    <div className="space-y-5">
      <PageHeader title="Goals" subtitle={`Track several goals at once. Projections assume ${(rate * 100).toFixed(1)}%/yr (a bond-like return, since goals have fixed dates).`} />

      {goals.length === 0 && (
        <Card>
          <p className="text-sm text-slate-600">No goals yet. Add a house down payment, a car, a wedding, or retirement.</p>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {goals.map((g) => {
          const months = monthsUntil(g.targetDate)
          const projected = totalValue(g.saved, g.monthly, rate, months / 12)
          const onTrack = projected >= g.target
          const need = requiredMonthly(g.target, g.saved, rate, Math.max(months, 1) / 12)
          return (
            <Card key={g.id}>
              <div className="mb-3 flex items-center justify-between gap-2">
                <input className="w-full text-lg font-semibold outline-none" value={g.name} onChange={(e) => update(g.id, { name: e.target.value })} />
                <Badge tone={onTrack ? 'green' : 'amber'}>{onTrack ? 'On track' : 'Behind'}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <NumberInput label="Target" prefix="$" value={g.target} onChange={(v) => update(g.id, { target: v })} step={1000} />
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-slate-700">Target date</span>
                  <input type="month" className="w-full rounded-lg border border-slate-300 px-3 py-2" value={g.targetDate} onChange={(e) => update(g.id, { targetDate: e.target.value })} />
                </label>
                <NumberInput label="Saved so far" prefix="$" value={g.saved} onChange={(v) => update(g.id, { saved: v })} step={100} />
                <NumberInput label="Adding monthly" prefix="$" value={g.monthly} onChange={(v) => update(g.id, { monthly: v })} step={25} />
              </div>
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-xs text-slate-500">
                  <span>{usd(g.saved)} of {usd(g.target)}</span>
                  <span>{Math.round((g.saved / (g.target || 1)) * 100)}%</span>
                </div>
                <Progress value={g.saved / (g.target || 1)} tone={onTrack ? 'green' : 'amber'} />
              </div>
              <p className="mt-3 text-sm text-slate-600">
                Projected by {g.targetDate}: <b>{usd(projected)}</b>.{' '}
                {!onTrack && <>Needs about <b>{usd(need)}/mo</b> to get there.</>}
              </p>
              <div className="mt-2 text-right">
                <Button variant="danger" onClick={() => set({ goals: goals.filter((x) => x.id !== g.id) })}>Delete</Button>
              </div>
            </Card>
          )
        })}
      </div>

      <div className="flex gap-2">
        <Button onClick={() => set({ goals: [...goals, { id: newId(), name: 'New goal', target: 20_000, targetDate: nextYear, saved: 0, monthly: 200 }] })}>
          + Add goal
        </Button>
        {goals.length > 0 && (
          <Button
            variant="ghost"
            onClick={() =>
              downloadCsv('goals.csv', goals, [
                { header: 'Goal', value: (g) => g.name },
                { header: 'Target', value: (g) => g.target },
                { header: 'Target date', value: (g) => g.targetDate },
                { header: 'Saved', value: (g) => g.saved },
                { header: 'Monthly', value: (g) => g.monthly },
                { header: 'Projected at target date', value: (g) => round2(totalValue(g.saved, g.monthly, rate, monthsUntil(g.targetDate) / 12)) },
              ])
            }
          >
            ⤓ Download CSV
          </Button>
        )}
      </div>
    </div>
  )
}
