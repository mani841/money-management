import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, PageHeader } from '../components/ui'

interface Q {
  q: string
  options: string[]
  answer: number
  why: string
  link?: { label: string; to: string }
}

// Written in our own words.
const QUESTIONS: Q[] = [
  { q: 'In cash-flow terms, what makes something an asset?', options: ['It is worth a lot', 'It puts money in your pocket each month', 'You bought it with cash'], answer: 1, why: 'The cash-flow view asks one question: does it pay you, or cost you, every month?', link: { label: 'Your balance sheet', to: '/cashflow/statement' } },
  { q: 'A $30,000 car with a $450/month loan payment is, in cash-flow terms…', options: ['An asset', 'A liability', 'Neither'], answer: 1, why: 'It has resale value, but each month it takes money out of your pocket (payment, insurance, fuel).' },
  { q: 'What does “pay yourself first” mean?', options: ['Spend on yourself before bills', 'Save and invest before you spend', 'Pay off the smallest bill first'], answer: 1, why: 'Automate saving on payday so it never depends on what is left over.', link: { label: 'Techniques', to: '/inspire/techniques' } },
  { q: 'Which raises your wealth faster over 30 years?', options: ['A raise you fully spend', 'Investing half of every raise', 'They are the same'], answer: 1, why: 'Spending rises to meet income unless you lock in saving first.', link: { label: 'Raise challenge', to: '/inspire/challenges' } },
  { q: 'Your passive income is $1,000/mo and expenses are $3,000/mo. Your freedom ratio is…', options: ['33%', '300%', '$2,000'], answer: 0, why: 'Passive income ÷ expenses = 1,000 ÷ 3,000 ≈ 33%. At 100% your expenses are covered.', link: { label: 'Freedom Day', to: '/cashflow/freedom' } },
  { q: 'A 22% credit card vs an index fund expected to earn ~10%: where should spare money go first?', options: ['Index fund', 'Credit card', 'Split evenly'], answer: 1, why: 'Paying off 22% debt is a guaranteed 22% return.', link: { label: 'Debt vs invest', to: '/start/debt' } },
  { q: 'Roughly how big a portfolio supports $40,000/yr of spending under the 4% rule?', options: ['$400,000', '$1,000,000', '$160,000'], answer: 1, why: '25 × yearly expenses: 25 × $40,000 = $1,000,000.' },
  { q: 'What does an expense ratio of 1% vs 0.03% do over 30 years?', options: ['Almost nothing', 'Can cost tens of thousands of dollars', 'Increases returns'], answer: 1, why: 'Fees compound against you just as returns compound for you.', link: { label: 'Simulator', to: '/grow/simulator' } },
  { q: 'Which is generally taxed less?', options: ['A gain on stock held 11 months', 'A gain on stock held 13 months', 'Both the same'], answer: 1, why: 'Holding more than a year qualifies for long-term capital-gains rates (0/15/20%).', link: { label: 'Tax calculator', to: '/tax/calculator' } },
  { q: 'Why keep an emergency fund before investing?', options: ['Cash earns more than stocks', 'So you never have to sell investments at a bad time', 'It is required by law'], answer: 1, why: 'A cash buffer lets your investments ride out crashes untouched.', link: { label: 'Emergency fund', to: '/start/emergency' } },
]

export default function Quiz() {
  const [picked, setPicked] = useState<(number | null)[]>(QUESTIONS.map(() => null))
  const answered = picked.filter((p) => p !== null).length
  const score = picked.filter((p, i) => p === QUESTIONS[i].answer).length

  return (
    <div className="space-y-5">
      <PageHeader title="Financial IQ quiz" subtitle="Ten quick questions. Each answer explains why and links to the tool that goes deeper." />
      <Card>
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-600">{answered}/{QUESTIONS.length} answered</span>
          <span className="text-lg font-semibold">Score: {score}/{QUESTIONS.length}</span>
          <Button variant="ghost" onClick={() => setPicked(QUESTIONS.map(() => null))}>Restart</Button>
        </div>
      </Card>
      {QUESTIONS.map((q, qi) => {
        const p = picked[qi]
        return (
          <Card key={qi}>
            <div className="mb-2 font-medium">{qi + 1}. {q.q}</div>
            <div className="flex flex-wrap gap-2">
              {q.options.map((o, oi) => {
                const state = p === null ? 'idle' : oi === q.answer ? 'right' : oi === p ? 'wrong' : 'idle'
                return (
                  <button
                    key={oi}
                    disabled={p !== null}
                    onClick={() => setPicked((a) => a.map((x, i) => (i === qi ? oi : x)))}
                    className={`rounded-full border px-3 py-1 text-sm ${state === 'right' ? 'border-emerald-500 bg-emerald-500 text-white' : state === 'wrong' ? 'border-rose-500 bg-rose-500 text-white' : 'border-slate-300 hover:bg-slate-50 disabled:opacity-60'}`}
                  >
                    {o}
                  </button>
                )
              })}
            </div>
            {p !== null && (
              <p className="mt-3 text-sm text-slate-700">
                {p === q.answer ? '✅ ' : '❌ '}
                {q.why} {q.link && <Link to={q.link.to} className="text-blue-600 underline">{q.link.label} →</Link>}
              </p>
            )}
          </Card>
        )
      })}
    </div>
  )
}
