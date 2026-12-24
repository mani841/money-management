import { Link } from 'react-router-dom'
import { Badge, Card, PageHeader, Stat } from '../components/ui'
import { instrumentById } from '../data/instruments'
import { ALLOCATIONS, type Profile } from '../lib/allocation'
import { pct, usd } from '../lib/finance'
import { rebalance, TAX_INEFFICIENT } from '../lib/rebalance'
import { usePortfolioPrices } from '../lib/usePortfolio'
import { usePlanStore } from '../store/usePlanStore'
import { Term } from '../components/Term'

export default function Rebalance() {
  const { lots, profile, set } = usePlanStore()
  const { prices, loading } = usePortfolioPrices()
  const target = profile ? ALLOCATIONS[profile] : null

  const current: Record<string, number> = {}
  for (const l of lots) current[l.assetClass] = (current[l.assetClass] ?? 0) + l.shares * (prices[l.ticker] ?? l.costPerShare)
  const total = Object.values(current).reduce((s, v) => s + v, 0)
  const rows = target ? rebalance(current, target) : []
  const needed = rows.filter((r) => r.action !== 'hold')
  const misplaced = lots.filter((l) => l.account === 'taxable' && TAX_INEFFICIENT.has(l.assetClass))

  return (
    <div className="space-y-5">
      <PageHeader title="Rebalance" subtitle={<>Over time, winners grow into a bigger share of your portfolio and raise your risk. <Term id="rebalancing">Rebalancing</Term> brings you back to your target <Term id="asset-allocation">asset allocation</Term>. A common rule: act when any class drifts more than 5 percentage points.</>} />

      <Card>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium">Target:</span>
          {(Object.keys(ALLOCATIONS) as Profile[]).map((p) => (
            <button key={p} onClick={() => set({ profile: p })} className={`rounded-full px-3 py-1 ${p === profile ? 'bg-slate-900 text-white' : 'bg-slate-100 hover:bg-slate-200'}`}>{p}</button>
          ))}
          <Link to="/grow/risk" className="ml-2 text-blue-600 underline">Take the risk quiz</Link>
        </div>
      </Card>

      {!lots.length && <Card><p className="text-sm text-slate-600">Add your holdings in the <Link className="text-blue-600 underline" to="/portfolio/holdings">tracker</Link> first.</p></Card>}
      {!target && lots.length > 0 && <Card><p className="text-sm text-slate-600">Choose a target allocation above.</p></Card>}

      {target && lots.length > 0 && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Portfolio value" value={usd(total)} hint={loading ? 'updating prices…' : undefined} />
            <Stat label="Biggest drift" value={pct(Math.max(...rows.map((r) => Math.abs(r.drift))), 1)} tone={needed.length ? 'bad' : 'good'} />
            <Stat label="Status" value={needed.length ? 'Rebalance' : 'On target'} tone={needed.length ? 'bad' : 'good'} />
          </div>

          <Card title="Current vs target">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase text-slate-500">
                  <tr><th className="py-2">Asset class</th><th className="text-right">Value</th><th className="text-right">Now</th><th className="text-right">Target</th><th className="text-right">Drift</th><th className="text-right">Action</th></tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.assetClass} className="border-t border-slate-100">
                      <td className="py-2">{instrumentById(r.assetClass)?.name ?? r.assetClass}</td>
                      <td className="text-right tabular-nums">{usd(r.value)}</td>
                      <td className="text-right tabular-nums">{pct(r.currentWeight)}</td>
                      <td className="text-right tabular-nums">{pct(r.targetWeight)}</td>
                      <td className={`text-right tabular-nums ${Math.abs(r.drift) > 0.05 ? 'font-semibold text-rose-600' : 'text-slate-500'}`}>{r.drift > 0 ? '+' : ''}{pct(r.drift)}</td>
                      <td className="text-right">
                        {r.action === 'hold' ? <Badge>Hold</Badge> : <Badge tone={r.action === 'buy' ? 'green' : 'red'}>{r.action === 'buy' ? 'Buy' : 'Sell'} {usd(Math.abs(r.amount))}</Badge>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-slate-600">
              Tax-smart ways to rebalance: direct new monthly money to the classes that are under target first; sell inside 401(k)/IRA accounts where trades aren't taxed; in taxable accounts, prefer selling lots with losses or long-term gains.
            </p>
          </Card>

          {misplaced.length > 0 && (
            <Card title={<><Term id="asset-location">Asset location</Term> hint</>}>
              <p className="text-sm text-slate-700">
                You hold {[...new Set(misplaced.map((l) => `${l.ticker} (${instrumentById(l.assetClass)?.name})`))].join(', ')} in a taxable account. Bond and REIT income is taxed at ordinary rates each year, so these usually belong in a 401(k) or IRA, with stock index funds in taxable accounts. When you next add money, consider buying them there instead.
              </p>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
