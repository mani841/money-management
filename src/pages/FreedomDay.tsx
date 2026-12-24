import { useState } from 'react'
import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, NumberInput, PageHeader, Progress, Stat } from '../components/ui'
import { instrumentById } from '../data/instruments'
import { balanceAfter, freedomDate, freedomMonths, freedomRatio, portfolioIncome } from '../lib/cashflow'
import { formatMonths, pct, usd } from '../lib/finance'
import { usePlanStore } from '../store/usePlanStore'
import { useCashFlowNumbers } from '../store/selectors'
import { Term } from '../components/Term'

export default function FreedomDay() {
  const { amount, monthly, returns, set } = usePlanStore()
  const n = useCashFlowNumbers()
  const [expenses, setExpenses] = useState(Math.round(n.expenses + n.liabilityPayments))
  const [yieldRate, setYieldRate] = useState(instrumentById('dividend').yield)
  const growth = returns.dividend ?? instrumentById('dividend').expectedReturn

  const passiveNow = n.passive
  const ratio = freedomRatio(passiveNow, expenses)
  const months = freedomMonths({ initial: amount, monthly, yieldRate, growthRate: growth, expenses, existingPassive: passiveNow })
  const date = freedomDate(months)
  const fiNumber = expenses * 12 * 25

  const horizon = Math.min(Number.isFinite(months) ? Math.ceil(months / 12) + 5 : 50, 60)
  const data = Array.from({ length: horizon + 1 }, (_, y) => ({
    year: y,
    income: Math.round(passiveNow + portfolioIncome(balanceAfter(amount, monthly, growth, y * 12), yieldRate)),
  }))

  return (
    <div className="space-y-5">
      <PageHeader title="Freedom Day" subtitle="The day your passive income covers your monthly expenses — when working becomes a choice, not a requirement." />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Today">
          <div className="grid grid-cols-2 gap-3">
            <NumberInput label="Monthly expenses" prefix="$" value={expenses} onChange={setExpenses} step={100} />
            <Stat label="Passive income now" value={`${usd(passiveNow)}/mo`} hint="from your income statement" />
          </div>
          <div className="mt-4">
            <div className="mb-1 flex justify-between text-sm">
              <span><Term id="passive-income">Passive income</Term> ÷ expenses</span>
              <b>{pct(Math.min(ratio, 9.99), 0)}</b>
            </div>
            <Progress value={ratio} tone="green" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Stat label={<><Term id="fi-number">FI number</Term> (25× yearly expenses)</>} value={usd(fiNumber)} hint="the 4% rule of thumb" />
            <Stat label="Capital needed at your yield" value={usd(Math.max(0, ((expenses - passiveNow) * 12) / yieldRate))} hint={`at ${pct(yieldRate)} income yield`} />
          </div>
        </Card>

        <Card title="Your path">
          <div className="grid grid-cols-3 gap-3">
            <NumberInput label="Starting amount" prefix="$" value={amount} onChange={(v) => set({ amount: v })} step={500} />
            <NumberInput label="Invest monthly" prefix="$" value={monthly} onChange={(v) => set({ monthly: v })} step={50} />
            <NumberInput label="Income yield" percent value={yieldRate} onChange={setYieldRate} />
          </div>
          <p className="mt-2 text-xs text-slate-500">Invested in dividend ETFs/REITs, reinvesting income, growing at {pct(growth)} total return (edit in Simulator).</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Stat label="Freedom Day" value={date ? date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Not within 100 yrs'} tone="good" />
            <Stat label="Time from now" value={formatMonths(months)} />
          </div>
        </Card>
      </div>

      <Card title="Passive income vs expenses">
        <div className="h-72">
          <ResponsiveContainer>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="year" tickFormatter={(y) => `Y${y}`} />
              <YAxis tickFormatter={(v) => usd(v)} width={70} />
              <Tooltip formatter={(v) => `${usd(Number(v))}/mo`} labelFormatter={(y) => `Year ${y}`} />
              <Legend />
              <ReferenceLine y={expenses} stroke="#e11d48" strokeDasharray="6 4" label={{ value: 'Expenses', fill: '#e11d48', position: 'insideTopLeft' }} />
              <Line dataKey="income" name="Monthly passive income" stroke="#16a34a" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  )
}
