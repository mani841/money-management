import { Link } from 'react-router-dom'
import { Badge, Card, PageHeader, Stat } from '../components/ui'
import { usd } from '../lib/finance'
import { harvestCandidates, longTermSoon } from '../lib/harvest'
import { marginalRate, taxableIncome } from '../lib/tax'
import { usePortfolioPrices } from '../lib/usePortfolio'
import { usePlanStore } from '../store/usePlanStore'
import { Term } from '../components/Term'

const TODAY = new Date()

export default function Harvesting() {
  const { lots, grossIncome, filingStatus } = usePlanStore()
  const { prices, missing, loading } = usePortfolioPrices()
  const taxable = taxableIncome(grossIncome, filingStatus)
  const marginal = marginalRate(taxable, filingStatus)

  const live = Object.fromEntries(Object.entries(prices).filter(([t]) => !missing.includes(t)))
  const losses = harvestCandidates(lots, live, TODAY, marginal)
  const soon = longTermSoon(lots, live, TODAY, taxable, filingStatus)
  const totalLoss = losses.reduce((s, c) => s - c.gain, 0)
  const totalSaved = losses.reduce((s, c) => s + c.estTaxSaved, 0)

  return (
    <div className="space-y-5">
      <PageHeader
        title="Tax-loss harvesting & holding periods"
        subtitle="Uses the lots in your portfolio tracker (taxable accounts only) and your income from the Tax tab. Estimates only — not tax advice."
      />

      {!lots.length && <Card><p className="text-sm text-slate-600">Add your purchases in the <Link to="/portfolio/holdings" className="text-blue-600 underline">portfolio tracker</Link> to see opportunities here.</p></Card>}
      {missing.length > 0 && !loading && <Card><p className="text-sm text-amber-700">No live price for {missing.join(', ')}, so those lots are skipped.</p></Card>}

      {lots.length > 0 && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Harvestable losses" value={usd(totalLoss)} />
            <Stat label="Estimated tax value" value={usd(totalSaved)} tone="good" hint={`at your ${Math.round(marginal * 100)}% bracket (short-term) or 15% (long-term)`} />
            <Stat label="Lots turning long-term soon" value={soon.length} hint="within 90 days" />
          </div>

          <Card title="Losses you could harvest">
            {losses.length === 0 ? (
              <p className="text-sm text-slate-500">No taxable lots are currently below what you paid.</p>
            ) : (
              <ul className="space-y-3">
                {losses.map((c) => (
                  <li key={c.lot.id} className="rounded-lg border border-slate-200 p-3 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span><b>{c.lot.ticker}</b> · {c.lot.shares} shares bought {c.lot.buyDate}</span>
                      <span className="text-rose-600">Loss {usd(-c.gain)}</span>
                    </div>
                    <div className="mt-1 text-slate-600">
                      {c.longTerm ? 'Long-term' : 'Short-term'} loss · worth about <b className="text-emerald-700">{usd(c.estTaxSaved)}</b> in tax if it offsets gains or income.
                    </div>
                    {c.washSaleRisk && <div className="mt-1"><Badge tone="red">Wash-sale risk</Badge> <span className="text-rose-700">{c.washSaleRisk}</span></div>}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
              <b>How it works:</b> sell the losing lot, then buy a <i>similar but not substantially identical</i> fund (for example one tracking a different index) to stay invested. Losses offset capital gains first, then up to $3,000 of ordinary income a year; the rest carries forward.
              <br />
              <b><Term id="wash-sale">Wash-sale rule</Term>:</b> if you buy the same or a substantially identical security within 30 days before or after the sale — in any account, including IRAs and a spouse's — the loss is disallowed. Pause automatic reinvestment of dividends in that fund too.
            </div>
          </Card>

          <Card title="Wait before you sell: lots about to become long-term">
            {soon.length === 0 ? (
              <p className="text-sm text-slate-500">No taxable lots with gains turn long-term in the next 90 days.</p>
            ) : (
              <ul className="space-y-3">
                {soon.map((s) => (
                  <li key={s.lot.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-3 text-sm">
                    <span><b>{s.lot.ticker}</b> lot from {s.lot.buyDate} becomes long-term in <b>{s.daysToLongTerm} days</b></span>
                    <span>
                      Tax if sold now {usd(s.taxIfSoldNow)} → after waiting {usd(s.taxIfWait)}: <b className="text-emerald-700">save {usd(s.taxIfSoldNow - s.taxIfWait)}</b>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </div>
  )
}
