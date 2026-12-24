import { QUADRANT_LABEL, TYPE_LABEL } from '../lib/cashflow'
import { newId, usePlanStore, type IncomeLine } from '../store/usePlanStore'
import { Button, NumberInput } from './ui'


export function IncomeEditor() {
  const { incomes, set } = usePlanStore()
  const update = (id: string, patch: Partial<IncomeLine>) => set({ incomes: incomes.map((x) => (x.id === id ? { ...x, ...patch } : x)) })

  return (
    <div className="space-y-2">
      {incomes.map((i) => (
        <div key={i.id} className="grid grid-cols-12 items-center gap-2">
          <input className="col-span-4 rounded-lg border border-slate-300 px-2 py-2 text-sm" value={i.name} onChange={(e) => update(i.id, { name: e.target.value })} />
          <select className="col-span-3 rounded-lg border border-slate-300 px-1 py-2 text-xs" value={i.type} onChange={(e) => update(i.id, { type: e.target.value as IncomeLine['type'] })}>
            {Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select className="col-span-2 rounded-lg border border-slate-300 px-1 py-2 text-xs" value={i.quadrant} onChange={(e) => update(i.id, { quadrant: e.target.value as IncomeLine['quadrant'] })}>
            {Object.entries(QUADRANT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <div className="col-span-2"><NumberInput label="" prefix="$" value={i.amount} onChange={(v) => update(i.id, { amount: v })} step={50} /></div>
          <button className="col-span-1 text-rose-500" aria-label="Remove" onClick={() => set({ incomes: incomes.filter((x) => x.id !== i.id) })}>✕</button>
        </div>
      ))}
      <Button variant="ghost" onClick={() => set({ incomes: [...incomes, { id: newId(), name: 'Dividends', amount: 50, type: 'portfolio', quadrant: 'I' }] })}>+ Add income</Button>
    </div>
  )
}
