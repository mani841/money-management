// Fictional, illustrative journeys. These are NOT real people and must always be labelled as such.
import type { Debt } from '../store/usePlanStore'

export interface Persona {
  id: string
  name: string
  illustrative: true
  age: number
  headline: string
  situation: string
  plan: string[]
  initial: number
  monthly: number // total monthly budget for debt + investing
  rate: number // investment return assumed
  retireAge: number
  debts?: Debt[]
}

export const PERSONAS: Persona[] = [
  {
    id: 'maya',
    name: 'Maya',
    illustrative: true,
    age: 25,
    headline: 'Starting early with $10,000',
    situation: 'First job, no debt, $10,000 from savings and a gift. Wants to retire comfortably.',
    plan: ['Keeps 3 months of expenses in high-yield savings.', 'Opens a Roth IRA and gets her full 401(k) match.', 'Invests $10,000 plus $300/month in an aggressive index-fund mix.'],
    initial: 10_000,
    monthly: 300,
    rate: 0.09,
    retireAge: 65,
  },
  {
    id: 'daniel',
    name: 'Daniel',
    illustrative: true,
    age: 40,
    headline: 'Clearing debt, then investing',
    situation: 'Has a credit card and a car loan. Can put $800/month toward debt and investing.',
    plan: ['Uses the debt avalanche: credit card first, then the car loan.', 'Once debt-free, invests the full $800/month.', 'Moderate allocation.'],
    initial: 0,
    monthly: 800,
    rate: 0.075,
    retireAge: 65,
    debts: [
      { id: 'cc', name: 'Credit card', balance: 6_000, apr: 0.22, minPayment: 180 },
      { id: 'car', name: 'Car loan', balance: 12_000, apr: 0.07, minPayment: 300 },
    ],
  },
  {
    id: 'linda',
    name: 'Linda',
    illustrative: true,
    age: 55,
    headline: 'Catching up at 55',
    situation: 'Kids are grown; has $10,000 saved and can now invest $2,000/month.',
    plan: ['Maxes her 401(k) including catch-up contributions.', 'Uses a moderate mix to limit big drops near retirement.', 'Plans to work until 67.'],
    initial: 10_000,
    monthly: 2_000,
    rate: 0.065,
    retireAge: 67,
  },
]
