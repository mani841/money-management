export type Profile = 'Conservative' | 'Moderate' | 'Aggressive'

export interface Slice {
  instrumentId: string
  weight: number
}

export const ALLOCATIONS: Record<Profile, Slice[]> = {
  Conservative: [
    { instrumentId: 'total', weight: 0.2 },
    { instrumentId: 'bonds', weight: 0.5 },
    { instrumentId: 'tbills', weight: 0.2 },
    { instrumentId: 'gold', weight: 0.1 },
  ],
  Moderate: [
    { instrumentId: 'total', weight: 0.5 },
    { instrumentId: 'intl', weight: 0.15 },
    { instrumentId: 'bonds', weight: 0.25 },
    { instrumentId: 'gold', weight: 0.1 },
  ],
  Aggressive: [
    { instrumentId: 'total', weight: 0.6 },
    { instrumentId: 'intl', weight: 0.2 },
    { instrumentId: 'stocks', weight: 0.1 },
    { instrumentId: 'reits', weight: 0.05 },
    { instrumentId: 'crypto', weight: 0.05 },
  ],
}

export interface QuizQuestion {
  q: string
  options: { label: string; score: number }[]
}

export const QUIZ: QuizQuestion[] = [
  { q: 'When will you need most of this money?', options: [{ label: 'Within 3 years', score: 0 }, { label: '3–10 years', score: 2 }, { label: '10+ years', score: 4 }] },
  { q: 'Your $10,000 drops to $7,000 in a crash. You…', options: [{ label: 'Sell to stop the loss', score: 0 }, { label: 'Hold and wait', score: 2 }, { label: 'Buy more', score: 4 }] },
  { q: 'Do you have 3–6 months of expenses saved separately?', options: [{ label: 'No', score: 0 }, { label: 'Partly', score: 1 }, { label: 'Yes', score: 3 }] },
  { q: 'How stable is your income?', options: [{ label: 'Unstable', score: 0 }, { label: 'Fairly stable', score: 2 }, { label: 'Very stable', score: 3 }] },
  { q: 'Investing experience?', options: [{ label: 'None', score: 0 }, { label: 'Some (funds/ETFs)', score: 2 }, { label: 'Experienced', score: 3 }] },
  { q: 'Which matters more to you?', options: [{ label: 'Not losing money', score: 0 }, { label: 'A balance', score: 2 }, { label: 'Maximum growth', score: 4 }] },
  { q: 'Do you carry credit-card or other debt above 8% interest?', options: [{ label: 'Yes, a lot', score: 0 }, { label: 'A little', score: 1 }, { label: 'None', score: 2 }] },
]

export const MAX_SCORE = QUIZ.reduce((s, q) => s + Math.max(...q.options.map((o) => o.score)), 0)

export function profileFromScore(score: number): Profile {
  const ratio = score / MAX_SCORE
  if (ratio < 0.4) return 'Conservative'
  if (ratio < 0.72) return 'Moderate'
  return 'Aggressive'
}

export function blendedReturn(slices: Slice[], returns: Record<string, number>): number {
  return slices.reduce((s, x) => s + x.weight * (returns[x.instrumentId] ?? 0), 0)
}

export const FIRST_STEPS = [
  'Build an emergency fund of 3–6 months of expenses in a high-yield savings account.',
  'Pay off debt above ~8% APR (credit cards first) — a guaranteed return.',
  'Capture any 401(k) employer match — it is free money.',
  'Open a Roth IRA (or HSA if eligible) for tax-free growth.',
  'Invest the rest using the allocation below; automate monthly contributions.',
]
