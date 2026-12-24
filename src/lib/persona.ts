import type { Persona } from '../data/personas'
import { payoff } from './debt'

export interface PersonaPoint {
  age: number
  invested: number
  debt: number
}

/**
 * Year-by-year journey. If the persona has debts, the monthly budget first pays them off
 * (avalanche); after that the whole budget is invested.
 */
export function personaJourney(p: Persona): { points: PersonaPoint[]; debtFreeMonths: number } {
  const months = (p.retireAge - p.age) * 12
  const debts = p.debts ?? []
  const minTotal = debts.reduce((s, d) => s + d.minPayment, 0)
  const plan = debts.length ? payoff(debts, Math.max(0, p.monthly - minTotal), 'avalanche') : null
  const debtFreeMonths = plan?.months ?? 0

  const points: PersonaPoint[] = []
  let invested = p.initial
  const i = p.rate / 12
  for (let m = 0; m <= months; m++) {
    if (m % 12 === 0) {
      const debt = plan?.balances[Math.min(m, plan.balances.length - 1)] ?? 0
      points.push({ age: p.age + m / 12, invested: Math.round(invested), debt: Math.round(debt) })
    }
    const contribution = m < debtFreeMonths ? 0 : p.monthly
    invested = (invested + contribution) * (1 + i)
  }
  return { points, debtFreeMonths }
}
