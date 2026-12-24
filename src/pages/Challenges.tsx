import { Badge, Button, Card, NumberInput, PageHeader, Progress, Stat } from '../components/ui'
import { totalValue, usd } from '../lib/finance'
import { usePlanStore, type Challenges as C } from '../store/usePlanStore'

const WEEK_TOTAL = (52 * 53) / 2 // $1 + $2 + … + $52 = $1,378

const TODAY = new Date()
const THIS_MONTH = `${TODAY.getFullYear()}-${String(TODAY.getMonth() + 1).padStart(2, '0')}`

function daysIn(ym: string) {
  const [y, m] = ym.split('-').map(Number)
  return new Date(y, m, 0).getDate()
}

export default function Challenges() {
  const { challenges: c, returns, set } = usePlanStore()
  const update = (patch: Partial<C>) => set({ challenges: { ...c, ...patch } })

  // 52-week challenge
  const savedWeeks = c.weeks52.reduce((s, done, i) => s + (done ? i + 1 : 0), 0)
  const weeksDone = c.weeks52.filter(Boolean).length

  // No-spend month
  const month = c.noSpendMonth || THIS_MONTH
  const days = daysIn(month)
  const noSpendCount = c.noSpendDays.slice(0, days).filter(Boolean).length
  let streak = 0
  for (let i = days - 1; i >= 0; i--) {
    if (c.noSpendDays[i]) streak++
    else if (streak) break
  }

  // Raise challenge
  const halfMonthly = c.raiseAmount / 2 / 12
  const raiseFuture = totalValue(0, halfMonthly, returns.sp500, 20)

  const badges = [
    { on: weeksDone >= 4, label: '🌱 First month of saving' },
    { on: weeksDone >= 26, label: '🔥 Halfway there' },
    { on: weeksDone === 52, label: '🏆 52-week champion' },
    { on: noSpendCount >= 7, label: '🛑 7 no-spend days' },
    { on: streak >= 5, label: '⚡ 5-day streak' },
  ]

  return (
    <div className="space-y-5">
      <PageHeader title="Challenges" subtitle="Small games that build big habits. Progress is saved in this browser." />

      <Card title="Badges">
        <div className="flex flex-wrap gap-2">
          {badges.map((b) => (
            <span key={b.label} className={`rounded-full px-3 py-1 text-sm ${b.on ? 'bg-amber-100 text-amber-900' : 'bg-slate-100 text-slate-400'}`}>
              {b.label}
            </span>
          ))}
        </div>
      </Card>

      <Card title="52-week savings challenge">
        <p className="mb-3 text-sm text-slate-600">Save $1 in week 1, $2 in week 2 … $52 in week 52 — {usd(WEEK_TOTAL)} by the end of the year. Tick each week when done.</p>
        <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-13">
          {c.weeks52.map((done, i) => (
            <button
              key={i}
              onClick={() => update({ weeks52: c.weeks52.map((x, j) => (j === i ? !x : x)) })}
              className={`rounded-md py-1.5 text-xs font-medium ${done ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              title={`Week ${i + 1}: $${i + 1}`}
            >
              ${i + 1}
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Stat label="Saved so far" value={usd(savedWeeks)} tone="good" />
          <Stat label="Weeks completed" value={`${weeksDone} / 52`} />
          <div className="self-center"><Progress value={savedWeeks / WEEK_TOTAL} tone="green" /></div>
        </div>
      </Card>

      <Card title="No-spend month">
        <p className="mb-3 text-sm text-slate-600">Mark each day you spent nothing beyond essentials (bills, groceries, commuting).</p>
        <div className="mb-3 flex items-center gap-3">
          <input type="month" className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" value={month} onChange={(e) => update({ noSpendMonth: e.target.value, noSpendDays: Array(31).fill(false) })} />
          <Badge tone="green">{noSpendCount} no-spend days</Badge>
          <Badge tone="amber">Streak: {streak}</Badge>
          <Button variant="ghost" onClick={() => update({ noSpendDays: Array(31).fill(false) })}>Reset</Button>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: days }, (_, i) => (
            <button
              key={i}
              onClick={() => update({ noSpendDays: c.noSpendDays.map((x, j) => (j === i ? !x : x)) })}
              className={`rounded-md py-2 text-sm ${c.noSpendDays[i] ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </Card>

      <Card title="Save half of your next raise">
        <div className="grid items-end gap-4 sm:grid-cols-4">
          <NumberInput label="Yearly raise (after tax)" prefix="$" value={c.raiseAmount} onChange={(v) => update({ raiseAmount: v })} step={500} />
          <Stat label="Enjoy now" value={`${usd(c.raiseAmount / 2 / 12)}/mo`} />
          <Stat label="Invest" value={`${usd(halfMonthly)}/mo`} tone="good" />
          <Stat label="Worth in 20 years" value={usd(raiseFuture)} tone="good" hint="S&P 500 assumption" />
        </div>
        <p className="mt-3 text-sm text-slate-600">You still feel richer today, and lifestyle creep can't swallow the whole raise.</p>
      </Card>
    </div>
  )
}
