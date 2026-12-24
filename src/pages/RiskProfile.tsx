import { useState } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Button, Card, PageHeader, Stat } from '../components/ui'
import { instrumentById } from '../data/instruments'
import { ALLOCATIONS, blendedReturn, FIRST_STEPS, profileFromScore, QUIZ, type Profile } from '../lib/allocation'
import { pct, totalValue, usd } from '../lib/finance'
import { usePlanStore } from '../store/usePlanStore'

export default function RiskProfile() {
  const { amount, monthly, years, returns, profile, set } = usePlanStore()
  const [answers, setAnswers] = useState<(number | null)[]>(QUIZ.map(() => null))
  const done = answers.every((a) => a !== null)

  const submit = () => {
    const score = answers.reduce<number>((s, a, i) => s + QUIZ[i].options[a ?? 0].score, 0)
    set({ profile: profileFromScore(score) })
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Risk profile" subtitle="Seven quick questions → a suggested way to split your money." />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Questionnaire">
          <ol className="space-y-4">
            {QUIZ.map((q, qi) => (
              <li key={qi}>
                <div className="mb-1.5 text-sm font-medium">
                  {qi + 1}. {q.q}
                </div>
                <div className="flex flex-wrap gap-2">
                  {q.options.map((o, oi) => (
                    <button
                      key={oi}
                      onClick={() => setAnswers((a) => a.map((x, i) => (i === qi ? oi : x)))}
                      className={`rounded-full border px-3 py-1 text-sm ${answers[qi] === oi ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 hover:bg-slate-50'}`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-5 flex items-center gap-3">
            <Button onClick={submit}>{done ? 'Show my allocation' : 'Answer all questions'}</Button>
            {!done && <span className="text-xs text-slate-500">{answers.filter((a) => a !== null).length}/{QUIZ.length} answered</span>}
          </div>
          <div className="mt-4 text-xs text-slate-500">
            Or pick directly:{' '}
            {(Object.keys(ALLOCATIONS) as Profile[]).map((p) => (
              <button key={p} className="mr-2 underline" onClick={() => set({ profile: p })}>
                {p}
              </button>
            ))}
          </div>
        </Card>

        {profile ? <AllocationView profile={profile} amount={amount} monthly={monthly} years={years} returns={returns} /> : (
          <Card title="Before you invest">
            <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
              {FIRST_STEPS.map((s) => <li key={s}>{s}</li>)}
            </ol>
          </Card>
        )}
      </div>
    </div>
  )
}

function AllocationView({ profile, amount, monthly, years, returns }: { profile: Profile; amount: number; monthly: number; years: number; returns: Record<string, number> }) {
  const slices = ALLOCATIONS[profile]
  const r = blendedReturn(slices, returns)
  const data = slices.map((s) => {
    const inst = instrumentById(s.instrumentId)
    return { name: inst.name, value: s.weight, color: inst.color, tickers: inst.tickers }
  })

  return (
    <Card title={`Your profile: ${profile}`}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-56">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={2}>
                {data.map((d) => <Cell key={d.name} fill={d.color} />)}
              </Pie>
              <Tooltip formatter={(v) => pct(Number(v), 0)} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <ul className="space-y-1.5 text-sm">
          {data.map((d) => (
            <li key={d.name} className="flex justify-between gap-2">
              <span>
                <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
                {d.name} {d.tickers[0] && <span className="text-slate-400">({d.tickers[0]})</span>}
              </span>
              <span className="tabular-nums">
                {pct(d.value, 0)} · {usd(amount * d.value)}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Stat label="Blended return (assumed)" value={pct(r)} />
        <Stat label={`Value in ${years} yrs`} value={usd(totalValue(amount, monthly, r, years))} tone="good" hint={`with ${usd(monthly)}/mo`} />
      </div>
      <div className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
        <div className="mb-1 font-semibold">Do these first</div>
        <ol className="list-decimal space-y-1 pl-5">
          {FIRST_STEPS.map((s) => <li key={s}>{s}</li>)}
        </ol>
      </div>
    </Card>
  )
}
