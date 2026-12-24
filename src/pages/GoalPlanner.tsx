import { useState } from 'react'
import { Card, NumberInput, PageHeader, Stat } from '../components/ui'
import { formatMonths, monthsToGoal, realValue, requiredMonthly, usd } from '../lib/finance'
import { usePlanStore } from '../store/usePlanStore'

export default function GoalPlanner() {
  const { amount, monthly, inflation, returns, set } = usePlanStore()
  const [goal, setGoal] = useState(100_000)
  const [years, setYears] = useState(10)
  const [rate, setRate] = useState(returns.sp500 ?? 0.1)
  const [inTodaysDollars, setInTodaysDollars] = useState(true)

  // A goal stated in today's dollars needs to grow with inflation.
  const nominalGoal = inTodaysDollars ? goal * Math.pow(1 + inflation, years) : goal
  const need = requiredMonthly(nominalGoal, amount, rate, years)
  const months = monthsToGoal(nominalGoal, amount, monthly, rate)

  return (
    <div className="space-y-5">
      <PageHeader title="Goal planner" subtitle="How much to invest each month to hit a target — or how long it takes at your current pace." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Your goal">
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberInput label="Goal amount" prefix="$" value={goal} onChange={setGoal} step={1000} />
            <NumberInput label="Years to reach it" value={years} onChange={(v) => setYears(Math.max(1, Math.round(v)))} min={1} />
            <NumberInput label="Starting amount" prefix="$" value={amount} onChange={(v) => set({ amount: v })} step={500} />
            <NumberInput label="Expected return" percent value={rate} onChange={setRate} />
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={inTodaysDollars} onChange={(e) => setInTodaysDollars(e.target.checked)} />
            Goal is in today's dollars (adjust for {(inflation * 100).toFixed(1)}% inflation)
          </label>
        </Card>
        <Card title="Answer">
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Invest per month" value={usd(need)} tone="good" hint={need === 0 ? 'Your starting amount already gets there' : `for ${years} years`} />
            <Stat label="Future amount needed" value={usd(nominalGoal)} hint={inTodaysDollars ? `= ${usd(realValue(nominalGoal, inflation, years))} today` : undefined} />
            <Stat label={`At your current ${usd(monthly)}/mo`} value={formatMonths(months)} hint="time to reach the goal" />
            <Stat label="Total you contribute" value={usd(amount + need * 12 * years)} />
          </div>
          <button className="mt-4 text-sm text-blue-600 underline" onClick={() => set({ monthly: Math.ceil(need) })}>
            Set my monthly plan to {usd(Math.ceil(need))}
          </button>
        </Card>
      </div>
    </div>
  )
}
