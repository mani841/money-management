import { Link } from 'react-router-dom'
import { DailyCard } from '../components/DailyCard'
import { Card, NumberInput, Stat } from '../components/ui'
import { instrumentById } from '../data/instruments'
import { formatMonths, monthsToGoal, totalValue, usd } from '../lib/finance'
import { usePlanStore } from '../store/usePlanStore'

const STEPS = [
  { to: '/start/emergency', title: '1. Protect', text: 'Set aside an emergency fund before investing.' },
  { to: '/start/debt', title: '2. Clear expensive debt', text: 'Paying off a 22% card beats any investment.' },
  { to: '/grow/risk', title: '3. Pick your mix', text: 'Answer 7 questions to get a suggested allocation.' },
  { to: '/grow/simulator', title: '4. See it grow', text: 'Compare $10k across savings, bonds, index funds and more.' },
  { to: '/plan/goals', title: '5. Set goals', text: 'House, car, retirement — track each one.' },
]

export default function Home() {
  const { amount, monthly, returns, set } = usePlanStore()
  const sp = returns.sp500 ?? instrumentById('sp500').expectedReturn
  const hysa = returns.hysa ?? instrumentById('hysa').expectedReturn

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-br from-blue-700 to-indigo-700 p-8 text-white">
        <h1 className="text-3xl font-bold">You have {usd(amount)}. What next?</h1>
        <p className="mt-2 max-w-2xl text-blue-100">
          A step-by-step planner: protect yourself first, clear costly debt, then grow your money with a mix that fits your risk.
        </p>
        <div className="mt-6 grid max-w-md grid-cols-2 gap-3 text-slate-900">
          <NumberInput label={<span className="text-blue-100">Starting amount</span>} prefix="$" value={amount} onChange={(v) => set({ amount: v })} step={500} />
          <NumberInput label={<span className="text-blue-100">Add each month</span>} prefix="$" value={monthly} onChange={(v) => set({ monthly: v })} step={50} />
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="In savings for 20 yrs" value={usd(totalValue(amount, monthly, hysa, 20))} hint={`at ${(hysa * 100).toFixed(1)}%`} />
        <Stat label="In an S&P 500 fund for 20 yrs" value={usd(totalValue(amount, monthly, sp, 20))} tone="good" hint={`at ${(sp * 100).toFixed(1)}% (assumed)`} />
        <Stat label="Time to $1 million" value={formatMonths(monthsToGoal(1_000_000, amount, monthly, sp))} hint="in an S&P 500 fund" />
      </div>

      <DailyCard />

      <Card title="Your path">
        <div className="grid gap-3 sm:grid-cols-5">
          {STEPS.map((s) => (
            <Link key={s.to} to={s.to} className="rounded-lg border border-slate-200 p-3 hover:border-blue-400 hover:bg-blue-50">
              <div className="font-semibold text-slate-900">{s.title}</div>
              <div className="mt-1 text-sm text-slate-600">{s.text}</div>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  )
}
