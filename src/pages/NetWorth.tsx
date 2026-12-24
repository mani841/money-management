import { useState } from 'react'
import { Area, ComposedChart, CartesianGrid, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Button, Card, NumberInput, PageHeader, Stat } from '../components/ui'
import { usd } from '../lib/finance'
import { usePortfolioPrices } from '../lib/usePortfolio'
import { usePlanStore } from '../store/usePlanStore'
import { downloadCsv } from '../lib/exportCsv'

const NOW = new Date()
const THIS_MONTH = `${NOW.getFullYear()}-${String(NOW.getMonth() + 1).padStart(2, '0')}`

export default function NetWorth() {
  const { snapshots, items, debts, lots, set } = usePlanStore()
  const { prices } = usePortfolioPrices()

  const portfolio = lots.reduce((s, l) => s + l.shares * (prices[l.ticker] ?? l.costPerShare), 0)
  const suggestedAssets = Math.round(items.filter((i) => i.kind === 'asset').reduce((s, i) => s + i.value, 0) + portfolio)
  const suggestedLiabilities = Math.round(items.filter((i) => i.kind === 'liability').reduce((s, i) => s + i.value, 0) + debts.reduce((s, d) => s + d.balance, 0))

  const [month, setMonth] = useState(THIS_MONTH)
  const [assets, setAssets] = useState(suggestedAssets)
  const [liabilities, setLiabilities] = useState(suggestedLiabilities)

  const sorted = [...snapshots].sort((a, b) => a.month.localeCompare(b.month))
  const data = sorted.map((s) => ({ ...s, net: s.assets - s.liabilities }))
  const first = data[0]
  const last = data.at(-1)

  const save = () => set({ snapshots: [...snapshots.filter((s) => s.month !== month), { month, assets, liabilities }] })

  return (
    <div className="space-y-5">
      <PageHeader title="Net worth over time" subtitle="Record a snapshot of your net worth once a month. Watching the line climb is one of the best motivators there is." />

      <Card title="Add this month's snapshot">
        <div className="grid items-end gap-3 sm:grid-cols-4">
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Month</span>
            <input type="month" className="w-full rounded-lg border border-slate-300 px-3 py-2" value={month} onChange={(e) => setMonth(e.target.value)} />
          </label>
          <NumberInput label="Everything you own" prefix="$" value={assets} onChange={setAssets} step={500} />
          <NumberInput label="Everything you owe" prefix="$" value={liabilities} onChange={setLiabilities} step={500} />
          <Button onClick={save}>Save snapshot</Button>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Suggested from your balance sheet{portfolio > 0 ? `, portfolio (${usd(portfolio)})` : ''} and debts:{' '}
          <button className="text-blue-600 underline" onClick={() => { setAssets(suggestedAssets); setLiabilities(suggestedLiabilities) }}>
            {usd(suggestedAssets)} / {usd(suggestedLiabilities)}
          </button>
          . Don't count the same thing twice (e.g. a fund in both the balance sheet and the tracker).
        </p>
      </Card>

      {last && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="Net worth now" value={usd(last.net)} tone={last.net >= 0 ? 'good' : 'bad'} hint={last.month} />
          <Stat label={`Change since ${first.month}`} value={usd(last.net - first.net)} tone={last.net >= first.net ? 'good' : 'bad'} />
          <Stat label="Snapshots" value={data.length} />
        </div>
      )}

      {data.length > 1 && (
        <Card title="Your trend">
          <div className="h-72">
            <ResponsiveContainer>
              <ComposedChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(v) => usd(v)} width={80} />
                <Tooltip formatter={(v) => usd(Number(v))} />
                <Legend />
                <Area dataKey="assets" name="Own" fill="#bbf7d0" stroke="#16a34a" />
                <Area dataKey="liabilities" name="Owe" fill="#fecdd3" stroke="#e11d48" />
                <Line dataKey="net" name="Net worth" stroke="#2563eb" strokeWidth={3} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {data.length > 0 && (
        <Card
          title={
            <div className="flex items-center justify-between">
              <span>History</span>
              <Button
                variant="ghost"
                onClick={() =>
                  downloadCsv('net-worth.csv', data, [
                    { header: 'Month', value: (s) => s.month },
                    { header: 'Own', value: (s) => s.assets },
                    { header: 'Owe', value: (s) => s.liabilities },
                    { header: 'Net worth', value: (s) => s.net },
                  ])
                }
              >
                ⤓ CSV
              </Button>
            </div>
          }
        >
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-slate-500">
              <tr><th className="py-2">Month</th><th className="text-right">Own</th><th className="text-right">Owe</th><th className="text-right">Net worth</th><th /></tr>
            </thead>
            <tbody>
              {[...data].reverse().map((s) => (
                <tr key={s.month} className="border-t border-slate-100">
                  <td className="py-2">{s.month}</td>
                  <td className="text-right tabular-nums">{usd(s.assets)}</td>
                  <td className="text-right tabular-nums">{usd(s.liabilities)}</td>
                  <td className="text-right font-semibold tabular-nums">{usd(s.net)}</td>
                  <td className="text-right"><button className="text-rose-500" aria-label="Delete" onClick={() => set({ snapshots: snapshots.filter((x) => x.month !== s.month) })}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  )
}
