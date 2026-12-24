import { useState } from 'react'
import { CartesianGrid, Legend, Line, LineChart, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ApiKeyCard } from '../components/ApiKeyCard'
import { Badge, Card, PageHeader, Stat } from '../components/ui'
import { BACKTEST_PROXY } from '../data/proxies'
import { instrumentById } from '../data/instruments'
import { ALLOCATIONS, type Profile } from '../lib/allocation'
import { blend, CRASHES, stressTest } from '../lib/backtest'
import { formatMonths, pct, usd } from '../lib/finance'
import { isDemoKey } from '../lib/market'
import { useMonthly } from '../lib/useMarket'
import { usePlanStore } from '../store/usePlanStore'

export default function StressTest() {
  const { profile: savedProfile, amount, returns } = usePlanStore()
  const [profile, setProfile] = useState<Profile>(savedProfile ?? 'Moderate')
  const [token, setToken] = useState(0)
  const demo = isDemoKey()

  const slices = ALLOCATIONS[profile]
  const weights: Record<string, number> = {}
  const fixed: Record<string, number> = {}
  const excluded: string[] = []
  for (const s of slices) {
    const proxy = BACKTEST_PROXY[s.instrumentId]
    if (proxy.ticker) weights[proxy.ticker] = (weights[proxy.ticker] ?? 0) + s.weight
    else if (s.instrumentId === 'crypto') excluded.push(instrumentById(s.instrumentId).name)
    else {
      weights[s.instrumentId] = s.weight
      fixed[s.instrumentId] = returns[s.instrumentId]
    }
  }
  const tickers = Object.keys(weights).filter((k) => !(k in fixed))
  const { data, errors, loading } = useMonthly(demo ? [] : [...tickers, 'SPY'], token)
  const ready = tickers.length > 0 && tickers.every((t) => data[t])
  const series = ready ? blend(data, weights, fixed) : []
  const sp = data.SPY ?? []
  const spSeries = sp.length ? blend({ SPY: sp }, { SPY: 1 }) : []
  const spMap = new Map(spSeries.map((p) => [p.month, p.value]))

  return (
    <div className="space-y-5">
      <PageHeader title="Crash stress test" subtitle="How your allocation would have handled real market crashes — how far it fell and how long it took to recover. Knowing this in advance makes it easier to stay invested." />
      <ApiKeyCard onSaved={() => setToken((t) => t + 1)} />

      <Card>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium">Allocation:</span>
          {(Object.keys(ALLOCATIONS) as Profile[]).map((p) => (
            <button key={p} onClick={() => setProfile(p)} className={`rounded-full px-3 py-1 text-sm ${p === profile ? 'bg-slate-900 text-white' : 'bg-slate-100 hover:bg-slate-200'}`}>
              {p}{p === savedProfile ? ' (yours)' : ''}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {slices.map((s) => {
            const proxy = BACKTEST_PROXY[s.instrumentId]
            return (
              <Badge key={s.instrumentId} tone={proxy.ticker ? 'blue' : 'slate'}>
                {pct(s.weight, 0)} {instrumentById(s.instrumentId).name} → {proxy.ticker ?? proxy.note}
              </Badge>
            )
          })}
        </div>
        {slices.some((s) => BACKTEST_PROXY[s.instrumentId].note) && (
          <p className="mt-2 text-xs text-slate-500">
            Stand-ins with longer histories are used where needed ({slices.filter((s) => BACKTEST_PROXY[s.instrumentId].note).map((s) => `${instrumentById(s.instrumentId).name}: ${BACKTEST_PROXY[s.instrumentId].note}`).join('; ')}).
            {excluded.length > 0 && ' Remaining weights are scaled up to 100%.'}
          </p>
        )}
      </Card>

      {demo && <Card><p className="text-sm text-slate-600">The stress test needs several funds (e.g. VTI, AGG, GLD), which the demo key cannot load. Add your free API key above.</p></Card>}
      {loading && !ready && <Card><p className="text-sm text-slate-500">Loading {tickers.filter((t) => !data[t]).join(', ')}… (uses {tickers.length} API requests the first time; cached for a day)</p></Card>}
      {Object.keys(errors).length > 0 && (
        <Card>
          {Object.entries(errors).map(([t, e]) => <p key={t} className="text-sm text-rose-600">{t}: {e}</p>)}
        </Card>
      )}

      {series.length > 0 && (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            {CRASHES.map((c) => {
              const r = stressTest(series, c)
              const spR = stressTest(spSeries, c)
              return (
                <Card key={c.id} title={c.name}>
                  {r ? (
                    <div className="grid grid-cols-2 gap-3">
                      <Stat label="Your mix fell" value={pct(r.fall, 0)} tone="bad" hint={spR ? `S&P 500: ${pct(spR.fall, 0)}` : undefined} />
                      <Stat label={`${usd(amount)} became`} value={usd(amount * (1 + r.fall))} />
                      <Stat label="Recovered in" value={r.monthsToRecover === null ? 'not yet' : formatMonths(r.monthsToRecover)} hint="from the bottom" />
                      <Stat label="Bottom" value={r.troughMonth} />
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">Not enough price history for every fund in this window.</p>
                  )}
                </Card>
              )
            })}
          </div>
          <Card title={`${profile} mix vs S&P 500 (growth of $1, monthly rebalanced)`}>
            <div className="h-80">
              <ResponsiveContainer>
                <LineChart data={series.map((p) => ({ month: p.month, mix: p.value, sp: spMap.has(p.month) ? spMap.get(p.month)! / (spMap.get(series[0].month) ?? 1) : undefined }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" minTickGap={40} />
                  <YAxis width={50} tickFormatter={(v) => `$${Number(v).toFixed(1)}`} />
                  <Tooltip formatter={(v) => `$${Number(v).toFixed(2)}`} />
                  <Legend />
                  {CRASHES.map((c) => <ReferenceArea key={c.id} x1={c.start} x2={c.end} fill="#fecdd3" fillOpacity={0.5} />)}
                  <Line dataKey="mix" name={`${profile} mix`} stroke="#2563eb" strokeWidth={2} dot={false} />
                  <Line dataKey="sp" name="S&P 500 (SPY)" stroke="#94a3b8" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-xs text-slate-500">Based on month-end prices, so the deepest intra-month lows are not captured. Past crashes don't predict the size of future ones.</p>
          </Card>
        </>
      )}
    </div>
  )
}
