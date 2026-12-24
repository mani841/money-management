import { Card, NumberInput, PageHeader } from '../components/ui'
import { formatMonths, milestones, usd } from '../lib/finance'
import { usePlanStore } from '../store/usePlanStore'

const THIS_YEAR = new Date().getFullYear()
const PACES = [100, 300, 500, 1000, 2000]

export default function Milestones() {
  const { amount, monthly, returns, set } = usePlanStore()
  const rate = returns.sp500
  const mine = milestones(amount, monthly, rate)

  return (
    <div className="space-y-5">
      <PageHeader title="Millionaire timeline" subtitle={`When you cross each milestone, investing in an S&P 500 fund at an assumed ${(rate * 100).toFixed(1)}%/yr.`} />

      <Card>
        <div className="grid max-w-md grid-cols-2 gap-4">
          <NumberInput label="Starting amount" prefix="$" value={amount} onChange={(v) => set({ amount: v })} step={500} />
          <NumberInput label="Monthly investment" prefix="$" value={monthly} onChange={(v) => set({ monthly: v })} step={50} />
        </div>
        <ol className="mt-6 grid gap-4 sm:grid-cols-4">
          {mine.map((m) => (
            <li key={m.target} className="rounded-xl border border-slate-200 p-4 text-center">
              <div className="text-2xl font-bold text-blue-700">{usd(m.target)}</div>
              <div className="mt-1 text-sm text-slate-700">{formatMonths(m.months)}</div>
              {Number.isFinite(m.months) && <div className="text-xs text-slate-400">in {THIS_YEAR + Math.round(m.months / 12)}</div>}
            </li>
          ))}
        </ol>
      </Card>

      <Card title="What a bigger monthly habit does">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="py-2">Monthly</th>
                <th>$100k</th>
                <th>$250k</th>
                <th>$500k</th>
                <th>$1M</th>
              </tr>
            </thead>
            <tbody>
              {PACES.map((p) => (
                <tr key={p} className={`border-t border-slate-100 ${p === monthly ? 'bg-blue-50 font-semibold' : ''}`}>
                  <td className="py-2">{usd(p)}</td>
                  {milestones(amount, p, rate).map((m) => (
                    <td key={m.target}>{formatMonths(m.months)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
