import { Link } from 'react-router-dom'
import { CashFlowPattern } from '../components/CashFlowPattern'
import { IncomeEditor } from '../components/IncomeEditor'
import { Badge, Button, Card, NumberInput, PageHeader, Stat } from '../components/ui'
import { classify } from '../lib/cashflow'
import { usd } from '../lib/finance'
import { useCashFlowNumbers } from '../store/selectors'
import { newId, usePlanStore, type CashItem } from '../store/usePlanStore'
import { Term } from '../components/Term'

export default function FinancialStatement() {
  const { items, budget, set } = usePlanStore()
  const n = useCashFlowNumbers()
  const update = (id: string, patch: Partial<CashItem>) => set({ items: items.map((x) => (x.id === id ? { ...x, ...patch } : x)) })

  const assets = items.filter((i) => i.kind === 'asset').reduce((s, i) => s + i.value, 0)
  const liabilities = items.filter((i) => i.kind === 'liability').reduce((s, i) => s + i.value, 0)
  const monthlyNet = n.earned + n.passive - n.expenses - n.liabilityPayments

  return (
    <div className="space-y-5">
      <PageHeader
        title="Your personal financial statement"
        subtitle={<>Inspired by ideas popularised in the book <i>Rich Dad Poor Dad</i> (Robert Kiyosaki): read your own finances like a business does, and judge what you own by whether it puts money <b>in</b> your pocket or takes it <b>out</b> each month.</>}
      />

      <Card title="Where your money flows each month">
        <CashFlowPattern earned={n.earned} passive={n.passive} expenses={n.expenses} toAssets={n.toAssets} liabilityPayments={n.liabilityPayments} />
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Income statement (monthly)">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Income</div>
          <IncomeEditor />
          <div className="mt-5 mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
            <span>Living expenses</span>
            <Link to="/start/budget" className="normal-case text-blue-600 underline">edit in Budget</Link>
          </div>
          <ul className="space-y-1 text-sm">
            {budget.filter((b) => b.kind !== 'saving').map((b) => (
              <li key={b.id} className="flex justify-between"><span>{b.name}</span><span className="tabular-nums">{usd(b.amount)}</span></li>
            ))}
            <li className="flex justify-between text-rose-700"><span>Payments on liabilities (from balance sheet)</span><span className="tabular-nums">{usd(n.liabilityPayments)}</span></li>
          </ul>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <Stat label="Total income" value={usd(n.earned + n.passive)} />
            <Stat label="Total out" value={usd(n.expenses + n.liabilityPayments)} />
            <Stat label="Monthly cash flow" value={usd(monthlyNet)} tone={monthlyNet >= 0 ? 'good' : 'bad'} />
          </div>
          <p className="mt-2 text-xs text-slate-500">Don't list a payment in both the budget and the balance sheet, or it is counted twice.</p>
        </Card>

        <Card title="Balance sheet">
          <div className="space-y-3">
            {items.map((i) => {
              const c = classify(i)
              return (
                <div key={i.id} className="rounded-lg border border-slate-200 p-3">
                  <div className="grid grid-cols-12 items-end gap-2">
                    <label className="col-span-5 text-sm">
                      <span className="mb-1 block font-medium text-slate-700">Item</span>
                      <input className="w-full rounded-lg border border-slate-300 px-2 py-2" value={i.name} onChange={(e) => update(i.id, { name: e.target.value })} />
                    </label>
                    <label className="col-span-3 text-sm">
                      <span className="mb-1 block font-medium text-slate-700">Own / owe</span>
                      <select className="w-full rounded-lg border border-slate-300 px-1 py-2" value={i.kind} onChange={(e) => update(i.id, { kind: e.target.value as CashItem['kind'] })}>
                        <option value="asset">I own it</option>
                        <option value="liability">I owe it</option>
                      </select>
                    </label>
                    <div className="col-span-4"><NumberInput label={i.kind === 'asset' ? 'Value' : 'Balance owed'} prefix="$" value={i.value} onChange={(v) => update(i.id, { value: v })} step={500} /></div>
                  </div>
                  <div className="mt-2 grid grid-cols-12 items-end gap-2">
                    <div className="col-span-5"><NumberInput label="Monthly cash flow (+ in / − out)" prefix="$" value={i.monthlyCashFlow} onChange={(v) => update(i.id, { monthlyCashFlow: v })} step={10} /></div>
                    <div className="col-span-6 flex flex-wrap gap-1 text-xs">
                      <Badge tone={i.kind === 'asset' ? 'blue' : 'slate'}>Accounting: {c.accountingView}</Badge>
                      <Badge tone={c.cashFlowView === 'asset' ? 'green' : c.cashFlowView === 'liability' ? 'red' : 'slate'}>Cash flow: {c.cashFlowView}</Badge>
                    </div>
                    <button className="col-span-1 text-rose-500" aria-label="Remove" onClick={() => set({ items: items.filter((x) => x.id !== i.id) })}>✕</button>
                  </div>
                  {c.differs && <p className="mt-2 text-xs text-amber-700">The two views disagree: worth {usd(i.value)} on paper, but it {c.cashFlowView === 'liability' ? 'costs you' : 'pays you'} {usd(Math.abs(i.monthlyCashFlow))} a month.</p>}
                </div>
              )
            })}
          </div>
          <div className="mt-3 flex gap-2">
            <Button variant="ghost" onClick={() => set({ items: [...items, { id: newId(), name: 'Rental property', kind: 'asset', value: 150_000, monthlyCashFlow: 300 }] })}>+ Add item</Button>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <Stat label="Own" value={usd(assets)} />
            <Stat label="Owe" value={usd(liabilities)} />
            <Stat label={<Term id="net-worth">Net worth</Term>} value={usd(assets - liabilities)} tone={assets >= liabilities ? 'good' : 'bad'} />
          </div>
        </Card>
      </div>

      <Card title="Balanced view">
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
          <li><b>“Your home is not an asset.”</b> In cash-flow terms a home you live in costs money every month (mortgage interest, tax, upkeep). In standard accounting it is an asset, and over decades homes have often built equity and provide housing you would otherwise rent. Both are true — just don't count it as income-producing.</li>
          <li><b>Borrowing to buy assets.</b> Leverage (e.g. mortgaged rental property) magnifies gains <i>and</i> losses. Vacancies, repairs and rate changes can turn positive cash flow negative. Keep reserves and don't over-borrow.</li>
          <li><b>Cash flow isn't everything.</b> Growth investments like broad index funds pay little income today but have historically grown in value; they still belong in the asset column.</li>
        </ul>
      </Card>
    </div>
  )
}
