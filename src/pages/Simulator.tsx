import { useState } from 'react'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { MonteCarloCard } from '../components/MonteCarloCard'
import { Term } from '../components/Term'
import { Badge, Button, Card, NumberInput, PageHeader, Stat } from '../components/ui'
import { INSTRUMENTS } from '../data/instruments'
import { downloadCsv, round2 } from '../lib/exportCsv'
import { afterTaxComparison, pct, projectSeries, realValue, totalValue, usd } from '../lib/finance'
import { usePlanStore } from '../store/usePlanStore'

const riskTone = { 'Very low': 'green', Low: 'green', Medium: 'blue', High: 'amber', 'Very high': 'red' } as const
const compact = (v: number) => (v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : `$${Math.round(v / 1000)}k`)

export default function Simulator() {
  const s = usePlanStore()
  const [selected, setSelected] = useState<string[]>(['hysa', 'bonds', 'sp500', 'gold'])
  const [showReal, setShowReal] = useState(false)

  const toggle = (id: string) => setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))

  const chosen = INSTRUMENTS.filter((i) => selected.includes(i.id))
  const series = chosen.map((i) => projectSeries(s.amount, s.monthly, s.returns[i.id], s.years, i.volatility > 0 ? s.feeRate : 0))
  const chartData = Array.from({ length: s.years + 1 }, (_, y) => {
    const row: Record<string, number> = { year: y, contributed: series[0]?.[y]?.contributed ?? s.amount + s.monthly * 12 * y }
    chosen.forEach((inst, k) => {
      const v = series[k][y].value
      row[inst.id] = showReal ? realValue(v, s.inflation, y) : v
    })
    return row
  })

  // Fee impact on an S&P 500 fund
  const sp = s.returns.sp500
  const lowFee = totalValue(s.amount, s.monthly, sp, s.years, 0.0003)
  const highFee = totalValue(s.amount, s.monthly, sp, s.years, 0.01)

  const tax = afterTaxComparison(s.amount, s.monthly, sp, s.years, {
    capGainsRate: 0.15,
    dividendYield: 0.015,
    dividendTaxRate: 0.15,
    retirementIncomeRate: 0.22,
  })

  const exportCsv = () =>
    downloadCsv(
      `growth-${s.years}yr.csv`,
      INSTRUMENTS.map((i) => {
        const v = totalValue(s.amount, s.monthly, s.returns[i.id], s.years, i.volatility > 0 ? s.feeRate : 0)
        return { i, v }
      }),
      [
        { header: 'Option', value: (r) => r.i.name },
        { header: 'Tickers', value: (r) => r.i.tickers.join(' ') },
        { header: 'Risk', value: (r) => r.i.risk },
        { header: 'Assumed return %', value: (r) => round2(s.returns[r.i.id] * 100) },
        { header: 'Starting amount', value: () => s.amount },
        { header: 'Monthly', value: () => s.monthly },
        { header: 'Years', value: () => s.years },
        { header: 'Total contributed', value: () => s.amount + s.monthly * 12 * s.years },
        { header: 'Future value', value: (r) => round2(r.v) },
        { header: "In today's dollars", value: (r) => round2(realValue(r.v, s.inflation, s.years)) },
      ],
    )

  return (
    <div className="space-y-5">
      <PageHeader title="Growth simulator" subtitle="How your money could grow in each option. Returns are long-run assumptions — edit them to match your own view." />

      <Card>
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <NumberInput label="Starting amount" prefix="$" value={s.amount} onChange={(v) => s.set({ amount: v })} step={500} />
          <NumberInput label="Monthly addition" prefix="$" value={s.monthly} onChange={(v) => s.set({ monthly: v })} step={50} />
          <NumberInput label="Years" value={s.years} onChange={(v) => s.set({ years: Math.max(1, Math.min(60, Math.round(v))) })} min={1} max={60} />
          <NumberInput label={<Term id="inflation">Inflation</Term>} percent value={s.inflation} onChange={(v) => s.set({ inflation: v })} />
          <label className="col-span-2 block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Fund fee (<Term id="expense-ratio">expense ratio</Term>): {pct(s.feeRate, 2)}</span>
            <input type="range" min={0.0003} max={0.015} step={0.0001} value={s.feeRate} onChange={(e) => s.set({ feeRate: +e.target.value })} className="w-full" />
          </label>
        </div>
      </Card>

      <Card
        title={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>Growth over {s.years} years</span>
            <label className="flex items-center gap-2 text-sm font-normal">
              <input type="checkbox" checked={showReal} onChange={(e) => setShowReal(e.target.checked)} />
              Show in today's dollars (after inflation)
            </label>
          </div>
        }
      >
        <div className="h-80">
          <ResponsiveContainer>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="year" tickFormatter={(y) => `Y${y}`} />
              <YAxis tickFormatter={compact} width={60} />
              <Tooltip formatter={(v) => usd(Number(v))} labelFormatter={(y) => `Year ${y}`} />
              <Legend />
              <Line dataKey="contributed" name="You put in" stroke="#cbd5e1" strokeDasharray="5 5" dot={false} />
              {chosen.map((i) => (
                <Line key={i.id} dataKey={i.id} name={i.name} stroke={i.color} strokeWidth={2} dot={false} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <MonteCarloCard />

      <Card title="Compare every option">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="py-2">Chart</th>
                <th>Option</th>
                <th>Risk</th>
                <th>Liquidity</th>
                <th className="w-28">Return / yr</th>
                <th className="text-right">Value in {s.years} yrs</th>
                <th className="text-right">In today's $</th>
              </tr>
            </thead>
            <tbody>
              {INSTRUMENTS.map((i) => {
                const v = totalValue(s.amount, s.monthly, s.returns[i.id], s.years, i.volatility > 0 ? s.feeRate : 0)
                return (
                  <tr key={i.id} className="border-t border-slate-100 align-top">
                    <td className="py-2">
                      <input type="checkbox" checked={selected.includes(i.id)} onChange={() => toggle(i.id)} />
                    </td>
                    <td>
                      <div className="font-medium">
                        <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full" style={{ background: i.color }} />
                        {i.name} {i.tickers.length > 0 && <span className="text-xs text-slate-400">({i.tickers.join(', ')})</span>}
                      </div>
                      <div className="text-xs text-slate-500">{i.note}</div>
                    </td>
                    <td>
                      <Badge tone={riskTone[i.risk]}>{i.risk}</Badge>
                    </td>
                    <td className="text-slate-600">{i.liquidity}</td>
                    <td>
                      <input
                        type="number"
                        step={0.1}
                        className="w-20 rounded border border-slate-300 px-2 py-1"
                        value={+(s.returns[i.id] * 100).toFixed(2)}
                        onChange={(e) => s.setReturn(i.id, (parseFloat(e.target.value) || 0) / 100)}
                      />
                      %
                    </td>
                    <td className="text-right font-semibold tabular-nums">{usd(v)}</td>
                    <td className="text-right tabular-nums text-slate-500">{usd(realValue(v, s.inflation, s.years))}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 print:hidden">
          <Button variant="ghost" onClick={s.resetReturns}>
            Reset returns to defaults
          </Button>
          <Button variant="ghost" onClick={exportCsv}>
            ⤓ Download CSV
          </Button>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Fees matter more than you think">
          <p className="mb-3 text-sm text-slate-600">Same S&P 500 investment, {s.years} years, different fund fees:</p>
          <div className="grid grid-cols-3 gap-3">
            <Stat label="0.03% index fund" value={usd(lowFee)} tone="good" />
            <Stat label="1.00% managed fund" value={usd(highFee)} tone="bad" />
            <Stat label="Lost to fees" value={usd(lowFee - highFee)} tone="bad" />
          </div>
        </Card>
        <Card title="Where you hold it matters (taxes)">
          <p className="mb-3 text-sm text-slate-600">
            S&P 500 fund, {s.years} years. Assumes 15% capital-gains and dividend tax, 22% tax on traditional withdrawals. Simplified.
          </p>
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Taxable brokerage" value={usd(tax.taxable)} />
            <Stat label="Traditional IRA/401k" value={usd(tax.traditional)} hint="contributions were pre-tax" />
            <Stat label="Roth IRA" value={usd(tax.roth)} tone="good" hint="tax-free withdrawals" />
          </div>
        </Card>
      </div>
    </div>
  )
}
