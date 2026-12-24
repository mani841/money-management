import { useState } from 'react'
import { Card, NumberInput, PageHeader, Stat } from '../components/ui'
import { pct, totalValue, usd } from '../lib/finance'
import { usePlanStore } from '../store/usePlanStore'

const STEPS = [
  { title: '401(k) up to the employer match', why: 'An instant 50–100% return on the matched dollars. Never leave this on the table.' },
  { title: 'Pay off high-interest debt', why: 'Anything above ~8% APR, especially credit cards.' },
  { title: 'Health Savings Account (if on an HDHP)', why: 'Triple tax advantage: deductible in, tax-free growth, tax-free out for medical costs.' },
  { title: 'Roth IRA', why: 'Tax-free growth and withdrawals in retirement. Contributions (not gains) can be withdrawn any time.' },
  { title: 'Rest of the 401(k) up to the limit', why: 'Lowers taxable income now; grows tax-deferred.' },
  { title: 'Taxable brokerage account', why: 'No limits and fully flexible. Use low-cost index ETFs and hold > 1 year for lower tax.' },
]

export default function AccountPriority() {
  const { amount, monthly, years, returns } = usePlanStore()
  const [nowRate, setNowRate] = useState(0.22)
  const [laterRate, setLaterRate] = useState(0.12)
  const r = returns.sp500

  // Same pre-tax budget: Traditional invests it all; Roth invests it after paying tax now.
  const pretaxMonthly = monthly
  const trad = totalValue(0, pretaxMonthly, r, years) * (1 - laterRate)
  const roth = totalValue(0, pretaxMonthly * (1 - nowRate), r, years)
  const winner = roth >= trad ? 'Roth' : 'Traditional'

  return (
    <div className="space-y-5">
      <PageHeader title="Which account first?" subtitle="The order most planners suggest for each new dollar. Limits change yearly — see the Tax tab for current figures." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="The usual order">
          <ol className="space-y-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">{i + 1}</span>
                <div>
                  <div className="font-medium">{s.title}</div>
                  <div className="text-sm text-slate-600">{s.why}</div>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs text-slate-500">Your {usd(amount)}: after the emergency fund, a Roth IRA is often the best first home for it.</p>
        </Card>

        <Card title="Roth or Traditional?">
          <p className="mb-3 text-sm text-slate-600">
            Same {usd(pretaxMonthly)}/mo of pre-tax income for {years} years at {pct(r)}. Roth pays tax now; Traditional pays tax later.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <NumberInput label="Your tax rate now" percent value={nowRate} onChange={setNowRate} />
            <NumberInput label="Expected rate in retirement" percent value={laterRate} onChange={setLaterRate} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Stat label="Traditional (after tax)" value={usd(trad)} tone={winner === 'Traditional' ? 'good' : 'default'} />
            <Stat label="Roth (tax-free)" value={usd(roth)} tone={winner === 'Roth' ? 'good' : 'default'} />
          </div>
          <p className="mt-3 text-sm text-slate-700">
            Rule of thumb: if you expect a <b>higher</b> tax rate later, choose Roth; if <b>lower</b>, choose Traditional. Equal rates → same result. Here: <b>{winner}</b>.
          </p>
        </Card>
      </div>
    </div>
  )
}
