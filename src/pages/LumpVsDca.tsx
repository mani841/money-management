import { useState } from 'react'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ApiKeyCard } from '../components/ApiKeyCard'
import { Button, Card, NumberInput, PageHeader, Stat } from '../components/ui'
import { lumpVsDca, lumpWinRate } from '../lib/backtest'
import { pct, usd } from '../lib/finance'
import { isDemoKey } from '../lib/market'
import { useMonthly } from '../lib/useMarket'
import { usePlanStore } from '../store/usePlanStore'
import { Term } from '../components/Term'

export default function LumpVsDca() {
  const { amount, returns } = usePlanStore()
  const [input, setInput] = useState(isDemoKey() ? 'IBM' : 'SPY')
  const [symbol, setSymbol] = useState(input)
  const [start, setStart] = useState('2018-01')
  const [months, setMonths] = useState(12)
  const [horizonYears, setHorizonYears] = useState(5)
  const [token, setToken] = useState(0)
  const { data, errors, loading } = useMonthly([symbol], token)
  const cashRate = returns.hysa

  const prices = data[symbol] ?? []
  const horizon = horizonYears * 12
  const r = lumpVsDca(prices, amount, months, start, cashRate, horizon)
  const rate = prices.length > horizon ? lumpWinRate(prices, months, horizon, cashRate) : null
  const winner = r.lumpEnd >= r.dcaEnd ? 'Lump sum' : 'Spreading it out'

  return (
    <div className="space-y-5">
      <PageHeader
        title="All at once, or spread it out?"
        subtitle={<>Invest your {usd(amount)} on day one, or in equal parts over several months (<Term id="dca">dollar-cost averaging</Term>)? Cash waiting to be invested earns {pct(cashRate)} in savings.</>}
      />
      <ApiKeyCard onSaved={() => setToken((t) => t + 1)} />

      <Card>
        <form className="grid items-end gap-4 sm:grid-cols-5" onSubmit={(e) => { e.preventDefault(); setSymbol(input.trim().toUpperCase()) }}>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Ticker</span>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2 uppercase" value={input} onChange={(e) => setInput(e.target.value)} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Start month</span>
            <input type="month" className="w-full rounded-lg border border-slate-300 px-3 py-2" value={start} onChange={(e) => setStart(e.target.value)} />
          </label>
          <NumberInput label="Spread over (months)" value={months} onChange={(v) => setMonths(Math.max(2, Math.min(36, Math.round(v))))} />
          <NumberInput label="Compare after (years)" value={horizonYears} onChange={(v) => setHorizonYears(Math.max(1, Math.min(25, Math.round(v))))} />
          <Button type="submit">Compare</Button>
        </form>
      </Card>

      {loading && !prices.length && <Card><p className="text-sm text-slate-500">Loading {symbol}…</p></Card>}
      {errors[symbol] && <Card><p className="text-sm text-rose-600">{symbol}: {errors[symbol]}</p></Card>}

      {r.points.length > 1 && (
        <>
          <div className="grid gap-4 sm:grid-cols-4">
            <Stat label="Lump sum" value={usd(r.lumpEnd)} tone={r.lumpEnd >= r.dcaEnd ? 'good' : 'default'} hint={`at ${r.points.at(-1)!.month}`} />
            <Stat label={`Spread over ${months} mo`} value={usd(r.dcaEnd)} tone={r.dcaEnd > r.lumpEnd ? 'good' : 'default'} />
            <Stat label="Winner this time" value={winner} hint={`by ${usd(Math.abs(r.lumpEnd - r.dcaEnd))}`} />
            <Stat label="Lump sum won historically" value={rate ? pct(rate.wins / rate.total, 0) : '—'} hint={rate ? `of ${rate.total} start months for ${symbol}, ${horizonYears}-yr horizon` : 'needs more history'} />
          </div>
          <Card title="Value over time">
            <div className="h-72">
              <ResponsiveContainer>
                <LineChart data={r.points}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" minTickGap={40} />
                  <YAxis tickFormatter={(v) => usd(v)} width={80} />
                  <Tooltip formatter={(v) => usd(Number(v))} />
                  <Legend />
                  <Line dataKey="lump" name="Lump sum" stroke="#2563eb" strokeWidth={2} dot={false} />
                  <Line dataKey="dca" name={`Spread over ${months} months`} stroke="#f59e0b" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Markets rise more often than they fall, so investing sooner has usually come out ahead — but spreading it out reduces regret if a crash comes right after you invest. If spreading it out is what gets you started, it is a fine choice.
            </p>
          </Card>
        </>
      )}
    </div>
  )
}
