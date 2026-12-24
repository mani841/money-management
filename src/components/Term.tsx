import type { ReactNode } from 'react'
import { GLOSSARY, type GlossaryId } from '../data/glossary'

/**
 * A financial term with a dotted underline; hovering or focusing it (Tab key) shows a
 * plain-English definition. All terms are also listed on the Glossary page.
 */
export function Term({ id, children }: { id: GlossaryId; children?: ReactNode }) {
  const g = GLOSSARY[id]
  return (
    <span className="group relative inline-block">
      <span tabIndex={0} className="cursor-help border-b border-dotted border-slate-400 focus:outline-none" aria-describedby={`term-${id}`}>
        {children ?? g.term}
      </span>
      <span
        id={`term-${id}`}
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 hidden w-64 -translate-x-1/2 rounded-lg bg-slate-900 p-3 text-left text-xs font-normal normal-case leading-relaxed tracking-normal text-white shadow-lg group-focus-within:block group-hover:block print:hidden"
      >
        <b className="block text-sm">{g.term}</b>
        {g.def}
      </span>
    </span>
  )
}
