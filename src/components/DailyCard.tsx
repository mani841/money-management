import { Link } from 'react-router-dom'
import { STORIES } from '../data/stories'
import { TAX_TIPS } from '../data/taxTips'
import { TECHNIQUES } from '../data/techniques'
import { usd } from '../lib/finance'
import { usePlanStore } from '../store/usePlanStore'

type Item = { kind: string; title: string; text: string; to: string }

const ITEMS: Item[] = [
  ...TECHNIQUES.map((t) => ({ kind: 'Technique', title: t.name, text: t.summary, to: '/inspire/techniques' })),
  ...STORIES.map((s) => ({ kind: s.kind === 'success' ? 'Real story' : 'Cautionary tale', title: s.name, text: s.lesson, to: '/inspire/stories' })),
  ...TAX_TIPS.filter((t) => !t.appliesIf).map((t) => ({ kind: 'Tax tip', title: t.title, text: t.body, to: '/tax/tips' })),
]

const DAY = Math.floor(Date.now() / 86_400_000)

export function DailyCard() {
  const { goals } = usePlanStore()
  // Spread consecutive days across categories instead of walking the list in order.
  const item = ITEMS[(DAY * 7) % ITEMS.length]
  const saved = goals.reduce((s, g) => s + g.saved, 0)
  const target = goals.reduce((s, g) => s + g.target, 0)
  const monthly = goals.reduce((s, g) => s + g.monthly, 0)

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Link to={item.to} className="rounded-xl border border-amber-200 bg-amber-50 p-5 hover:bg-amber-100 md:col-span-2">
        <div className="text-xs font-semibold uppercase tracking-wide text-amber-700">Today's {item.kind.toLowerCase()}</div>
        <div className="mt-1 text-lg font-semibold text-slate-900">{item.title}</div>
        <p className="mt-1 text-sm text-slate-700">{item.text}</p>
      </Link>
      <Link to="/plan/goals" className="rounded-xl border border-slate-200 bg-white p-5 hover:border-blue-300">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Your progress</div>
        {goals.length ? (
          <>
            <div className="mt-1 text-lg font-semibold">{usd(saved)} of {usd(target)}</div>
            <p className="text-sm text-slate-600">
              across {goals.length} goal{goals.length > 1 ? 's' : ''}. {monthly > 0 ? `${usd(monthly)} going in each month — keep it up!` : 'Add a monthly amount to get moving.'}
            </p>
          </>
        ) : (
          <p className="mt-1 text-sm text-slate-600">Set your first goal — a house, a car, or retirement — and track it here.</p>
        )}
      </Link>
    </div>
  )
}
