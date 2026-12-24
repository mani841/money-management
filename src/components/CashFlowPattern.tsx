import { usd } from '../lib/finance'

interface Props {
  earned: number
  passive: number
  expenses: number
  toAssets: number // monthly money going into investments / things that pay you
  liabilityPayments: number // monthly money going out on things that cost you
}

type Pattern = 'free' | 'builder' | 'treadmill' | 'short'

function patternOf(p: Props): Pattern {
  const income = p.earned + p.passive
  if (p.passive >= p.expenses && p.expenses > 0) return 'free'
  if (income < p.expenses + p.liabilityPayments) return 'short'
  return p.toAssets >= p.liabilityPayments ? 'builder' : 'treadmill'
}

const DESCRIPTIONS: Record<Pattern, { title: string; text: string; tone: string }> = {
  short: { title: 'Paycheck to paycheck', text: 'Everything that comes in goes straight back out. First step: free up a surplus (budget, debt plan).', tone: 'bg-rose-50 text-rose-900 border-rose-200' },
  treadmill: { title: 'Upgrade treadmill', text: 'There is a surplus, but more of it goes to payments on things that cost you money than to things that pay you.', tone: 'bg-amber-50 text-amber-900 border-amber-200' },
  builder: { title: 'Asset builder', text: 'Your surplus flows mostly into the asset column. Keep going — each dollar invested starts paying you back.', tone: 'bg-emerald-50 text-emerald-900 border-emerald-200' },
  free: { title: 'Assets pay the bills', text: 'Your passive income covers your expenses. Work has become optional.', tone: 'bg-blue-50 text-blue-900 border-blue-200' },
}

function Box({ title, amount, className }: { title: string; amount: number; className: string }) {
  return (
    <div className={`rounded-lg border-2 px-3 py-2 text-center ${className}`}>
      <div className="text-xs font-semibold uppercase tracking-wide">{title}</div>
      <div className="text-lg font-bold tabular-nums">{usd(amount)}</div>
    </div>
  )
}

/** An original diagram of where *this* user's monthly money flows. */
export function CashFlowPattern(p: Props) {
  const pattern = patternOf(p)
  const d = DESCRIPTIONS[pattern]
  const surplus = p.earned + p.passive - p.expenses - p.liabilityPayments

  return (
    <div>
      <div className="grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
        <div className="space-y-2">
          <Box title="Earned income" amount={p.earned} className="border-slate-300 bg-white" />
          <Box title="Passive income" amount={p.passive} className="border-emerald-400 bg-emerald-50" />
        </div>
        <div className="text-center text-2xl text-slate-400">→</div>
        <div className="space-y-2">
          <Box title="Living expenses" amount={p.expenses} className="border-slate-300 bg-slate-50" />
          <Box title="Payments on liabilities" amount={p.liabilityPayments} className="border-rose-300 bg-rose-50" />
        </div>
        <div className="text-center text-2xl text-slate-400">→</div>
        <div className="space-y-2">
          <Box title="Into assets" amount={p.toAssets} className="border-emerald-400 bg-emerald-50" />
          <Box title="Left unassigned" amount={Math.max(0, surplus - p.toAssets)} className="border-dashed border-slate-300 bg-white" />
        </div>
      </div>
      <p className="mt-2 text-center text-xs text-slate-500">Money put into assets comes back as passive income — the loop that builds wealth.</p>
      <div className={`mt-4 rounded-lg border p-3 text-sm ${d.tone}`}>
        <b>Your pattern: {d.title}.</b> {d.text}
      </div>
    </div>
  )
}
