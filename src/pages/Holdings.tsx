import { useState } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { ApiKeyCard } from '../components/ApiKeyCard'
import { Badge, Button, Card, NumberInput, PageHeader, Stat } from '../components/ui'
import { INSTRUMENTS, instrumentById } from '../data/instruments'
import { classForTicker } from '../data/proxies'
import { pct, usd } from '../lib/finance'
import { lotStatus } from '../lib/harvest'
import { usePortfolioPrices } from '../lib/usePortfolio'
import { newId, usePlanStore, type AccountType, type Lot } from '../store/usePlanStore'
import { Term } from '../components/Term'
import { downloadCsv, round2 } from '../lib/exportCsv'

const TODAY = new Date()
const TODAY_ISO = `${TODAY.getFullYear()}-${String(TODAY.getMonth() + 1).padStart(2, '0')}-${String(TODAY.getDate()).padStart(2, '0')}`
const ACCOUNTS: Record<AccountType, string> = { taxable: 'Taxable brokerage', traditional: '401(k) / Traditional IRA', roth: 'Roth IRA' }

export default function Holdings() {
  const { lots, set } = usePlanStore()
  const { prices, quotes, errors, loading, missing, refresh, reload } = usePortfolioPrices()
  const [draft, setDraft] = useState({ ticker: '', shares: 10, cost: 100, date: TODAY_ISO, account: 'taxable' as AccountType })

  const statuses = lots.map((l) => lotStatus(l, prices[l.ticker] ?? l.costPerShare, TODAY))
  const value = statuses.reduce((s, x) => s + x.value, 0)
  const cost = lots.reduce((s, l) => s + l.shares * l.costPerShare, 0)
  const dayChange = lots.reduce((s, l) => s + l.shares * (quotes[l.ticker]?.change ?? 0), 0)

  const byClass = Object.entries(
    statuses.reduce<Record<string, number>>((acc, s) => ({ ...acc, [s.lot.assetClass]: (acc[s.lot.assetClass] ?? 0) + s.value }), {}),
  ).map(([cls, v]) => ({ cls, name: instrumentById(cls)?.name ?? cls, value: v, color: instrumentById(cls)?.color ?? '#94a3b8' }))

  const add = () => {
    const ticker = draft.ticker.trim().toUpperCase()
    if (!ticker || draft.shares <= 0) return
    const lot: Lot = { id: newId(), ticker, shares: draft.shares, costPerShare: draft.cost, buyDate: draft.date, account: draft.account, assetClass: classForTicker(ticker) }
    set({ lots: [...lots, lot] })
    setDraft((d) => ({ ...d, ticker: '' }))
  }
  const update = (id: string, patch: Partial<Lot>) => set({ lots: lots.map((l) => (l.id === id ? { ...l, ...patch } : l)) })
  const exportCsv = () =>
    downloadCsv('holdings.csv', statuses, [
      { header: 'Ticker', value: (s) => s.lot.ticker },
      { header: 'Asset class', value: (s) => instrumentById(s.lot.assetClass)?.name ?? s.lot.assetClass },
      { header: 'Account', value: (s) => ACCOUNTS[s.lot.account] },
      { header: 'Bought on', value: (s) => s.lot.buyDate },
      { header: 'Shares', value: (s) => s.lot.shares },
      { header: 'Cost per share', value: (s) => s.lot.costPerShare },
      { header: 'Price', value: (s) => round2(s.price) },
      { header: 'Value', value: (s) => round2(s.value) },
      { header: 'Gain', value: (s) => round2(s.gain) },
      { header: 'Days held', value: (s) => s.days },
      { header: 'Long-term', value: (s) => (s.longTerm ? 'yes' : 'no') },
    ])

  return (
    <div className="space-y-5">
      <PageHeader title="Portfolio tracker" subtitle={<>Enter what you own — one row per purchase (a <Term id="tax-lot">tax lot</Term>), so the app can track holding periods for taxes.</>} />
      <ApiKeyCard onSaved={reload} />

      <div className="grid gap-4 sm:grid-cols-4">
        <Stat label="Market value" value={usd(value)} />
        <Stat label="Cost basis" value={usd(cost)} />
        <Stat label="Total gain / loss" value={`${usd(value - cost)} (${pct(cost ? (value - cost) / cost : 0)})`} tone={value >= cost ? 'good' : 'bad'} />
        <Stat label="Today" value={usd(dayChange)} tone={dayChange >= 0 ? 'good' : 'bad'} hint="latest trading day" />
      </div>

      <Card title="Add a purchase">
        <div className="grid items-end gap-3 sm:grid-cols-6">
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Ticker</span>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2 uppercase" placeholder="VTI" value={draft.ticker} onChange={(e) => setDraft({ ...draft, ticker: e.target.value })} />
          </label>
          <NumberInput label="Shares" value={draft.shares} onChange={(v) => setDraft({ ...draft, shares: v })} step={1} />
          <NumberInput label="Price paid / share" prefix="$" value={draft.cost} onChange={(v) => setDraft({ ...draft, cost: v })} step={1} />
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Bought on</span>
            <input type="date" className="w-full rounded-lg border border-slate-300 px-3 py-2" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Account</span>
            <select className="w-full rounded-lg border border-slate-300 px-2 py-2" value={draft.account} onChange={(e) => setDraft({ ...draft, account: e.target.value as AccountType })}>
              {Object.entries(ACCOUNTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <Button onClick={add}>Add</Button>
        </div>
      </Card>

      {lots.length > 0 && (
        <div className="grid gap-5 lg:grid-cols-3">
          <Card
            className="lg:col-span-2"
            title={
              <div className="flex items-center justify-between">
                <span>Holdings</span>
                <span className="flex gap-2 print:hidden">
                  <Button variant="ghost" onClick={exportCsv}>⤓ CSV</Button>
                  <Button variant="ghost" onClick={refresh}>{loading ? 'Loading…' : 'Refresh prices'}</Button>
                </span>
              </div>
            }
          >
            {missing.length > 0 && !loading && (
              <p className="mb-2 text-xs text-amber-700">
                No live price for {missing.join(', ')} — showing your purchase price instead.{' '}
                {missing.map((t) => errors[t]).filter(Boolean)[0]}
              </p>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-2">Ticker</th>
                    <th>Class</th>
                    <th>Account</th>
                    <th className="text-right">Shares</th>
                    <th className="text-right">Price</th>
                    <th className="text-right">Value</th>
                    <th className="text-right">Gain</th>
                    <th>Held</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {statuses.map((s) => (
                    <tr key={s.lot.id} className="border-t border-slate-100">
                      <td className="py-2 font-semibold">{s.lot.ticker}</td>
                      <td>
                        <select className="rounded border border-slate-200 px-1 py-0.5 text-xs" value={s.lot.assetClass} onChange={(e) => update(s.lot.id, { assetClass: e.target.value })}>
                          {INSTRUMENTS.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
                        </select>
                      </td>
                      <td className="text-xs text-slate-600">{ACCOUNTS[s.lot.account]}</td>
                      <td className="text-right tabular-nums">{s.lot.shares}</td>
                      <td className="text-right tabular-nums">{usd(s.price, 2)}</td>
                      <td className="text-right tabular-nums">{usd(s.value)}</td>
                      <td className={`text-right tabular-nums ${s.gain >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{usd(s.gain)}</td>
                      <td><Badge tone={s.longTerm ? 'green' : 'amber'}>{s.longTerm ? 'Long-term' : `${s.days}d`}</Badge></td>
                      <td><button className="text-rose-500" aria-label="Remove" onClick={() => set({ lots: lots.filter((l) => l.id !== s.lot.id) })}>✕</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          <Card title="By asset class">
            <div className="h-56">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={byClass} dataKey="value" nameKey="name" innerRadius={45} outerRadius={85}>
                    {byClass.map((d) => <Cell key={d.cls} fill={d.color} />)}
                  </Pie>
                  <Tooltip formatter={(v) => usd(Number(v))} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="space-y-1 text-sm">
              {byClass.map((d) => (
                <li key={d.cls} className="flex justify-between">
                  <span><span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />{d.name}</span>
                  <span className="tabular-nums">{pct(value ? d.value / value : 0, 0)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}
    </div>
  )
}
