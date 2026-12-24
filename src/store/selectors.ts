import { earnedIncome, passiveIncome } from '../lib/cashflow'
import { usePlanStore } from './usePlanStore'

/** Monthly cash-flow totals shared by the Cash Flow pages. */
export function useCashFlowNumbers() {
  const { incomes, budget, items } = usePlanStore()
  const earned = earnedIncome(incomes)
  const passive = passiveIncome(incomes)
  const expenses = budget.filter((b) => b.kind !== 'saving').reduce((s, b) => s + b.amount, 0)
  const toAssets = budget.filter((b) => b.kind === 'saving').reduce((s, b) => s + b.amount, 0)
  const liabilityPayments = items.reduce((s, i) => s + Math.max(0, -i.monthlyCashFlow), 0)
  const itemIncome = items.reduce((s, i) => s + Math.max(0, i.monthlyCashFlow), 0)
  return { earned, passive, expenses, toAssets, liabilityPayments, itemIncome }
}
