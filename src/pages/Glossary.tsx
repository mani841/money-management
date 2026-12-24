import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Card, PageHeader } from '../components/ui'
import { GLOSSARY, type GlossaryId } from '../data/glossary'

const ENTRIES = (Object.entries(GLOSSARY) as [GlossaryId, (typeof GLOSSARY)[GlossaryId]][]).sort((a, b) => a[1].term.localeCompare(b[1].term))

export default function Glossary() {
  const [q, setQ] = useState('')
  const { hash } = useLocation()
  const target = hash.slice(1)

  useEffect(() => {
    if (target) document.getElementById(target)?.scrollIntoView({ block: 'center' })
  }, [target])

  const needle = q.trim().toLowerCase()
  const list = ENTRIES.filter(([, g]) => !needle || g.term.toLowerCase().includes(needle) || g.def.toLowerCase().includes(needle))
  const letters = [...new Set(list.map(([, g]) => g.term[0].toUpperCase()))]

  return (
    <div className="space-y-5">
      <PageHeader title="Glossary" subtitle={`${ENTRIES.length} money terms in plain English. Dotted-underlined words across the app link here — hover them for a quick definition.`} />
      <input
        className="w-full max-w-md rounded-lg border border-slate-300 px-3 py-2"
        placeholder="Search terms…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {letters.map((L) => (
        <Card key={L} title={L}>
          <dl className="grid gap-4 md:grid-cols-2">
            {list
              .filter(([, g]) => g.term[0].toUpperCase() === L)
              .map(([id, g]) => (
                <div key={id} id={id} className={`rounded-lg p-2 ${id === target ? 'bg-amber-50 ring-2 ring-amber-300' : ''}`}>
                  <dt className="font-semibold text-slate-900">{g.term}</dt>
                  <dd className="text-sm text-slate-600">{g.def}</dd>
                </div>
              ))}
          </dl>
        </Card>
      ))}
      {!list.length && <p className="text-sm text-slate-500">No terms match “{q}”.</p>}
    </div>
  )
}
