import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { IncomeEditor } from '../components/IncomeEditor'
import { Card, PageHeader, Stat } from '../components/ui'
import { earnedIncome, passiveIncome, QUADRANT_LABEL } from '../lib/cashflow'
import { pct, usd } from '../lib/finance'
import { usePlanStore, type Quadrant } from '../store/usePlanStore'

const COLORS: Record<Quadrant, string> = { E: '#64748b', S: '#0ea5e9', B: '#7c3aed', I: '#16a34a' }

const IDEAS: Record<Quadrant, string> = {
  E: 'Employee: trade time for a salary. Stable, but income stops when work stops. Use benefits (401k match, HSA) to the full.',
  S: 'Self-employed: you own the job. Higher potential, but income still depends on your hours. Look at Solo 401(k) and business deductions.',
  B: 'Business owner: you own a system that works without you. Hardest to build; income can continue without your time.',
  I: 'Investor: your money works for you — dividends, interest, rent. Everyone can start here, even with $10,000.',
}

export default function IncomeMix() {
  const { incomes } = usePlanStore()
  const total = incomes.reduce((s, i) => s + i.amount, 0)
  const data = (Object.keys(QUADRANT_LABEL) as Quadrant[]).map((q) => ({
    q,
    name: QUADRANT_LABEL[q],
    amount: incomes.filter((i) => i.quadrant === q).reduce((s, i) => s + i.amount, 0),
  }))
  const investorShare = total ? data.find((d) => d.q === 'I')!.amount / total : 0

  return (
    <div className="space-y-5">
      <PageHeader
        title="Income mix"
        subtitle={<>Four ways people earn money — employee, self-employed, business owner, investor — a framework from Robert Kiyosaki's <i>Cashflow Quadrant</i>. Most people earn only one way; adding investor income is the easiest second step.</>}
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Your monthly income sources">
          <IncomeEditor />
        </Card>
        <Card title="By source">
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={(v) => usd(v)} width={70} />
                <Tooltip formatter={(v) => `${usd(Number(v))}/mo`} />
                <Bar dataKey="amount">{data.map((d) => <Cell key={d.q} fill={COLORS[d.q]} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-3">
            <Stat label="Earned" value={usd(earnedIncome(incomes))} />
            <Stat label="Passive + portfolio" value={usd(passiveIncome(incomes))} tone="good" />
            <Stat label="Investor share" value={pct(investorShare, 0)} />
          </div>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {data.map((d) => (
          <Card key={d.q}>
            <div className="mb-1 flex items-center gap-2">
              <span className="inline-block h-3 w-3 rounded-full" style={{ background: COLORS[d.q] }} />
              <b>{d.name}</b>
            </div>
            <p className="text-sm text-slate-600">{IDEAS[d.q]}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}
