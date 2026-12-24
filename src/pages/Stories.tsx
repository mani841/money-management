import { useState } from 'react'
import { Badge, Card, NumberInput, PageHeader, Stat } from '../components/ui'
import { STORIES, type Story } from '../data/stories'
import { pct, realValue, totalValue, usd } from '../lib/finance'
import { usePlanStore } from '../store/usePlanStore'

export default function Stories() {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Real-life money stories"
        subtitle="Ordinary people who built wealth quietly — and one who lost a fortune. Summaries are in our own words from public reporting; follow each source link for the full story. These people have no connection to this app."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        {STORIES.map((s) => (
          <StoryCard key={s.id} story={s} />
        ))}
      </div>
    </div>
  )
}

function StoryCard({ story: s }: { story: Story }) {
  const { amount, monthly, inflation } = usePlanStore()
  const [open, setOpen] = useState(false)
  const [years, setYears] = useState(s.strategy?.years ?? 30)

  return (
    <Card className={s.kind === 'cautionary' ? 'border-rose-200' : ''}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{s.name}</h3>
          <div className="text-sm text-slate-500">{s.who}</div>
        </div>
        <Badge tone={s.kind === 'success' ? 'green' : 'red'}>{s.kind === 'success' ? 'Success story' : 'Cautionary tale'}</Badge>
      </div>
      <p className="mt-3 text-sm text-slate-700">{s.summary}</p>
      <dl className="mt-3 space-y-1 text-sm">
        <div><dt className="inline font-semibold">Key habit: </dt><dd className="inline text-slate-700">{s.habit}</dd></div>
        <div><dt className="inline font-semibold">Lesson: </dt><dd className="inline text-slate-700">{s.lesson}</dd></div>
        <div><dt className="inline font-semibold">As reported: </dt><dd className="inline text-slate-700">{s.reported}</dd></div>
      </dl>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        <a href={s.sourceUrl} target="_blank" rel="noreferrer" className="text-blue-600 underline">
          Source: {s.sourceName} ↗
        </a>
        {s.strategy && (
          <button onClick={() => setOpen((o) => !o)} className="rounded-lg bg-blue-600 px-3 py-1.5 font-medium text-white hover:bg-blue-700">
            {open ? 'Hide' : 'What if you did the same?'}
          </button>
        )}
      </div>

      {open && s.strategy && (
        <div className="mt-4 rounded-lg bg-blue-50 p-4">
          <div className="text-sm text-slate-700">
            <b>{s.strategy.label}</b> with your {usd(amount)} + {usd(monthly)}/mo, assuming {pct(s.strategy.rate)} a year:
          </div>
          <div className="mt-3 max-w-[10rem]">
            <NumberInput label="Years" value={years} onChange={(v) => setYears(Math.max(1, Math.min(70, Math.round(v))))} />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-3">
            <Stat label="You put in" value={usd(amount + monthly * 12 * years)} />
            <Stat label={`Value in ${years} yrs`} value={usd(totalValue(amount, monthly, s.strategy.rate, years))} tone="good" />
            <Stat label="In today's dollars" value={usd(realValue(totalValue(amount, monthly, s.strategy.rate, years), inflation, years))} />
          </div>
          <p className="mt-2 text-xs text-slate-500">An illustration with an assumed return — not what any individual earned, and not a prediction.</p>
        </div>
      )}
    </Card>
  )
}
