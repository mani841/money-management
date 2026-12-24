import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, PageHeader } from '../components/ui'
import { TECHNIQUES } from '../data/techniques'

export default function Techniques() {
  const [done, setDone] = useState<Record<string, boolean>>({})

  return (
    <div className="space-y-5">
      <PageHeader title="Money management techniques" subtitle="Proven habits that make saving automatic. Pick one, start this week, and add another when it sticks." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {TECHNIQUES.map((t) => (
          <Card key={t.id} className="flex flex-col">
            <h3 className="text-lg font-semibold text-slate-900">{t.name}</h3>
            <p className="mt-1 text-sm text-slate-600">{t.summary}</p>
            <div className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">How to start</div>
            <ul className="mt-1 space-y-1 text-sm">
              {t.steps.map((s, i) => {
                const key = `${t.id}-${i}`
                return (
                  <li key={key}>
                    <label className="flex gap-2">
                      <input type="checkbox" checked={!!done[key]} onChange={(e) => setDone((d) => ({ ...d, [key]: e.target.checked }))} className="mt-1" />
                      <span className={done[key] ? 'text-slate-400 line-through' : ''}>{s}</span>
                    </label>
                  </li>
                )
              })}
            </ul>
            <div className="mt-auto pt-4">
              <Link to={t.tryIt.path} className="inline-block rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700">
                Try it: {t.tryIt.label} →
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
