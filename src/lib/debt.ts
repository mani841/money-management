import type { Debt } from '../store/usePlanStore'

export type Strategy = 'avalanche' | 'snowball'

export interface PayoffResult {
  months: number
  totalInterest: number
  order: string[] // debt names in the order they were paid off
  balances: number[] // total balance remaining; balances[m] = after m months (balances[0] = start)
}

/**
 * Simulate paying all debts with their minimums plus `extra` per month.
 * Avalanche: extra goes to highest APR first. Snowball: smallest balance first.
 * Freed-up minimums roll into the next target.
 */
export function payoff(debts: Debt[], extra: number, strategy: Strategy, maxMonths = 600): PayoffResult {
  const list = debts.filter((d) => d.balance > 0).map((d) => ({ ...d }))
  const budget = list.reduce((s, d) => s + d.minPayment, 0) + extra
  let totalInterest = 0
  const order: string[] = []
  let month = 0
  const balances = [list.reduce((s, d) => s + d.balance, 0)]

  const sortFn =
    strategy === 'avalanche'
      ? (a: Debt, b: Debt) => b.apr - a.apr
      : (a: Debt, b: Debt) => a.balance - b.balance

  while (list.some((d) => d.balance > 0.005) && month < maxMonths) {
    month++
    for (const d of list) {
      if (d.balance <= 0) continue
      const interest = d.balance * (d.apr / 12)
      d.balance += interest
      totalInterest += interest
    }
    let available = budget
    // pay minimums
    for (const d of list) {
      if (d.balance <= 0) continue
      const pay = Math.min(d.minPayment, d.balance, available)
      d.balance -= pay
      available -= pay
    }
    // extra to target(s)
    const active = list.filter((d) => d.balance > 0).sort(sortFn)
    for (const d of active) {
      if (available <= 0) break
      const pay = Math.min(available, d.balance)
      d.balance -= pay
      available -= pay
    }
    for (const d of list) {
      if (d.balance <= 0.005 && !order.includes(d.name)) {
        d.balance = 0
        order.push(d.name)
      }
    }
    balances.push(list.reduce((s, d) => s + Math.max(0, d.balance), 0))
  }
  return { months: list.some((d) => d.balance > 0.005) ? Infinity : month, totalInterest, order, balances }
}

/** Debts above the expected after-tax investment return should be paid first. */
export function payFirst(apr: number, expectedReturn: number): boolean {
  return apr >= expectedReturn
}
