import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Badge, Card, PageHeader, Stat } from '../components/ui'
import { PERSONAS } from '../data/personas'
import { formatMonths, pct, usd } from '../lib/finance'
import { personaJourney } from '../lib/persona'

const compact = (v: number) => (v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : `$${Math.round(v / 1000)}k`)

export default function Personas() {
  return (
    <div className="space-y-5">
      <PageHeader title="Example journeys" subtitle="Three made-up people at different life stages, run through the same calculators you use. They are illustrations, not real people." />
      {PERSONAS.map((p) => {
        const { points, debtFreeMonths } = personaJourney(p)
        const end = points.at(-1)!
        return (
          <Card key={p.id}>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-semibold text-slate-900">
                {p.name}, {p.age} — {p.headline}
              </h3>
              <Badge tone="amber">Illustrative example — fictional</Badge>
            </div>
            <div className="grid gap-5 lg:grid-cols-3">
              <div className="text-sm">
                <p className="text-slate-700">{p.situation}</p>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-700">
                  {p.plan.map((s) => <li key={s}>{s}</li>)}
                </ul>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Stat label={`At age ${p.retireAge}`} value={usd(end.invested)} tone="good" />
                  <Stat label="Assumed return" value={pct(p.rate)} />
                  {p.debts && <Stat label="Debt-free after" value={formatMonths(debtFreeMonths)} />}
                </div>
              </div>
              <div className="h-64 lg:col-span-2">
                <ResponsiveContainer>
                  <AreaChart data={points}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="age" tickFormatter={(a) => `${Math.round(a)}`} />
                    <YAxis tickFormatter={compact} width={60} />
                    <Tooltip formatter={(v) => usd(Number(v))} labelFormatter={(a) => `Age ${Math.round(Number(a))}`} />
                    <Legend />
                    <Area dataKey="invested" name="Invested" stroke="#16a34a" fill="#bbf7d0" />
                    {p.debts && <Area dataKey="debt" name="Debt" stroke="#e11d48" fill="#fecdd3" />}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </Card>
        )
      })}
    </div>
  )
}
