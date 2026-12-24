import { useMemo, useState } from 'react'
import { Area, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { INSTRUMENTS, instrumentById } from '../data/instruments'
import { ALLOCATIONS, blendedReturn } from '../lib/allocation'
import { pct, usd } from '../lib/finance'
import { monteCarlo } from '../lib/montecarlo'
import { usePlanStore } from '../store/usePlanStore'
import { Term } from './Term'
import { Card, Stat } from './ui'

const compact = (v: number) => (v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : `$${Math.round(v / 1000)}k`)
const RUNS = 1000

export function MonteCarloCard() {
  const { amount, monthly, years, returns, feeRate, profile } = usePlanStore()
  const [choice, setChoice] = useState<string>(profile ? 'profile' : 'sp500')

  // For the profile mix, volatility is the weighted average of its parts — this ignores
  // diversification between them, so the range shown is somewhat wider than reality.
  const { rate, volatility, label } = useMemo(() => {
    if (choice === 'profile' && profile) {
      const slices = ALLOCATIONS[profile]
      return {
        rate: blendedReturn(slices, returns),
        volatility: slices.reduce((s, x) => s + x.weight * instrumentById(x.instrumentId).volatility, 0),
        label: `${profile} mix`,
      }
    }
    const inst = instrumentById(choice)
    return { rate: returns[inst.id], volatility: inst.volatility, label: inst.name }
  }, [choice, profile, returns])

  const result = useMemo(
    () => monteCarlo({ initial: amount, monthly, rate, volatility, years, feeRate, runs: RUNS }),
    [amount, monthly, rate, volatility, years, feeRate],
  )
  const data = result.bands.map((b) => ({ ...b, band: [b.p10, b.p90] }))

  return (
    <Card
      title={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>
            Range of outcomes (<Term id="monte-carlo">Monte Carlo</Term>, {RUNS.toLocaleString()} runs)
          </span>
          <select className="rounded-lg border border-slate-300 px-2 py-1 text-sm font-normal" value={choice} onChange={(e) => setChoice(e.target.value)}>
            {profile && <option value="profile">My {profile} mix</option>}
            {INSTRUMENTS.filter((i) => i.volatility > 0).map((i) => (
              <option key={i.id} value={i.id}>{i.name}</option>
            ))}
          </select>
        </div>
      }
    >
      <p className="mb-3 text-sm text-slate-600">
        Real markets don't grow in a straight line. Each run draws random monthly returns averaging {pct(rate)} a year with {pct(volatility, 0)} <Term id="volatility">volatility</Term> for {label}. The shaded band holds the middle 80% of outcomes.
      </p>
      <div className="grid gap-3 sm:grid-cols-4">
        <Stat label="Bad case (10th percentile)" value={usd(result.final.p10)} tone="bad" hint="1 in 10 runs ended below this" />
        <Stat label="Typical (median)" value={usd(result.final.p50)} />
        <Stat label="Good case (90th percentile)" value={usd(result.final.p90)} tone="good" />
        <Stat label="Chance of ending below what you put in" value={pct(result.probBelowContributed, 0)} tone={result.probBelowContributed > 0.1 ? 'bad' : 'good'} />
      </div>
      <div className="mt-4 h-72">
        <ResponsiveContainer>
          <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="year" tickFormatter={(y) => `Y${y}`} />
            <YAxis tickFormatter={compact} width={60} />
            <Tooltip
              formatter={(v) => (Array.isArray(v) ? `${usd(Number(v[0]))} – ${usd(Number(v[1]))}` : usd(Number(v)))}
              labelFormatter={(y) => `Year ${y}`}
            />
            <Legend />
            <Area dataKey="band" name="10th–90th percentile" stroke="none" fill="#bfdbfe" fillOpacity={0.7} />
            <Line dataKey="p50" name="Median" stroke="#2563eb" strokeWidth={2} dot={false} />
            <Line dataKey="contributed" name="You put in" stroke="#94a3b8" strokeDasharray="5 5" dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 text-xs text-slate-500">
        Simplified model: returns are random and independent each month, and real crashes can be worse than a normal distribution suggests.
        {choice === 'profile' && ' For the mix, volatility is a weighted average of its parts, which ignores diversification — so the real range is likely a bit narrower.'}
      </p>
    </Card>
  )
}
