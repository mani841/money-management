import { useState } from 'react'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ApiKeyCard } from '../components/ApiKeyCard'
import { Button, Card, NumberInput, PageHeader, Stat } from '../components/ui'
import { maxDrawdown, seriesCagr, simulate } from '../lib/backtest'
import { cagr, pct, usd } from '../lib/finance'
import { isDemoKey } from '../lib/market'
import { useMonthly } from '../lib/useMarket'
import { usePlanStore } from '../store/usePlanStore'
import { Term } from '../components/Term'

const compact = (v: number) => (v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : `$${Math.round(v / 1000)}k`)

export default function Backtest() {
  const { amount, monthly, set } = usePlanStore()
  const [input, setInput] = useState(isDemoKey() ? 'IBM' : 'SPY')
  const [symbol, setSymbol] = useState(input)
  const [start, setStart] = useState('2015-01')
  const [token, setToken] = useState(0)
  const { data, errors, loading } = useMonthly([symbol], token)

  const prices = data[symbol] ?? []
  const sim = simulate(prices, amount, monthly, start)
  const last = sim.at(-1)
  const lumpOnly = simulate(prices, amount, 0, start)
  const dd = maxDrawdown(lumpOnly)
  const years = sim.length > 1 ? (sim.length - 1) / 12 : 0

  return (
    <div className="space-y-5">
      <PageHeader title="Backtest with real prices" subtitle="What would your money be worth today if you had invested in a fund or stock in the past? Uses monthly prices with dividends reinvested." />
      <ApiKeyCard onSaved={() => setToken((t) => t + 1)} />

      <Card>
        <form
          className="grid items-end gap-4 sm:grid-cols-5"
          onSubmit={(e) => {
            e.preventDefault()
            setSymbol(input.trim().toUpperCase())
          }}
        >
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Ticker</span>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2 uppercase" value={input} onChange={(e) => setInput(e.target.value)} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Start month</span>
            <input type="month" className="w-full rounded-lg border border-slate-300 px-3 py-2" value={start} onChange={(e) => setStart(e.target.value)} />
          </label>
          <NumberInput label="Starting amount" prefix="$" value={amount} onChange={(v) => set({ amount: v })} step={500} />
          <NumberInput label="Monthly addition" prefix="$" value={monthly} onChange={(v) => set({ monthly: v })} step={50} />
          <Button type="submit">Run backtest</Button>
        </form>
        <p className="mt-2 text-xs text-slate-500">Try SPY or VOO (S&P 500), VTI (total market), QQQ (Nasdaq 100), BND (bonds), GLD (gold), or any stock.</p>
      </Card>

      {loading && !prices.length && <Card><p className="text-sm text-slate-500">Loading {symbol}…</p></Card>}
      {errors[symbol] && <Card><p className="text-sm text-rose-600">{symbol}: {errors[symbol]}</p></Card>}

      {last && (
        <>
          <div className="grid gap-4 sm:grid-cols-4">
            <Stat label="You put in" value={usd(last.contributed)} />
            <Stat label="Worth today" value={usd(last.value)} tone={last.value >= last.contributed ? 'good' : 'bad'} hint={`as of ${prices.at(-1)!.date}`} />
            <Stat label={<>{symbol} growth / yr (<Term id="cagr">CAGR</Term>)</>} value={pct(seriesCagr(lumpOnly))} hint={`$${amount.toLocaleString()} lump sum → ${usd(lumpOnly.at(-1)!.value)} (${pct(cagr(amount, lumpOnly.at(-1)!.value, years))}/yr)`} />
            <Stat label={<>Worst drop (<Term id="drawdown">drawdown</Term>)</>} value={dd ? pct(dd.drawdown, 0) : '—'} tone="bad" hint={dd ? `${dd.peakMonth} → ${dd.troughMonth}${dd.recoveryMonth ? `, recovered ${dd.recoveryMonth}` : ', not yet recovered'}` : undefined} />
          </div>
          {sim[0].month !== start && <p className="text-xs text-amber-700">Data for {symbol} starts in {sim[0].month}, so the backtest starts there.</p>}

          <Card title={`${symbol} since ${sim[0].month}`}>
            <div className="h-80">
              <ResponsiveContainer>
                <LineChart data={sim}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" minTickGap={40} />
                  <YAxis tickFormatter={compact} width={60} />
                  <Tooltip formatter={(v) => usd(Number(v))} />
                  <Legend />
                  <Line dataKey="contributed" name="You put in" stroke="#94a3b8" strokeDasharray="5 5" dot={false} />
                  <Line dataKey="value" name="Value" stroke="#2563eb" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-xs text-slate-500">Monthly closing prices understate intra-month swings. Past performance does not predict future results.</p>
          </Card>
        </>
      )}
    </div>
  )
}
