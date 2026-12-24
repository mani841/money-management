// Cash-flow view of personal finances: something is an asset if it puts money in your pocket
// each month and a liability if it takes money out. This differs from standard accounting,
// where anything you own with value is an asset — the app shows both views side by side.
import type { CashItem, IncomeLine } from '../store/usePlanStore'

export const TYPE_LABEL: Record<IncomeLine['type'], string> = { earned: 'Earned (you work for it)', passive: 'Passive (rent, business)', portfolio: 'Portfolio (dividends, interest)' }
export const QUADRANT_LABEL: Record<IncomeLine['quadrant'], string> = { E: 'Employee', S: 'Self-employed', B: 'Business owner', I: 'Investor' }

export type CashFlowLabel = 'asset' | 'liability' | 'neutral'

export interface Classification {
  cashFlowView: CashFlowLabel
  accountingView: CashItem['kind']
  differs: boolean
}

export function classify(item: Pick<CashItem, 'kind' | 'monthlyCashFlow'>): Classification {
  const cashFlowView: CashFlowLabel = item.monthlyCashFlow > 0 ? 'asset' : item.monthlyCashFlow < 0 ? 'liability' : 'neutral'
  return { cashFlowView, accountingView: item.kind, differs: cashFlowView !== 'neutral' && cashFlowView !== item.kind }
}

/** Income that does not require you to work for it: passive (rent, business) + portfolio (dividends, interest). */
export function passiveIncome(incomes: IncomeLine[]): number {
  return incomes.filter((i) => i.type !== 'earned').reduce((s, i) => s + i.amount, 0)
}

export const earnedIncome = (incomes: IncomeLine[]) => incomes.filter((i) => i.type === 'earned').reduce((s, i) => s + i.amount, 0)

/** Passive income ÷ expenses. 1.0 or more = expenses covered without working. */
export function freedomRatio(passive: number, expenses: number): number {
  return expenses > 0 ? passive / expenses : passive > 0 ? Infinity : 0
}

export interface FreedomInput {
  initial: number
  monthly: number
  yieldRate: number // income paid out each year, e.g. 0.035 for a dividend ETF
  growthRate: number // total return with income reinvested
  expenses: number // monthly
  existingPassive?: number // monthly passive income you already have
  maxYears?: number
}

/** Monthly passive income a portfolio of `balance` produces. */
export const portfolioIncome = (balance: number, yieldRate: number) => (balance * yieldRate) / 12

/** Months until portfolio income + existing passive income covers monthly expenses (Infinity if never). */
export function freedomMonths(p: FreedomInput): number {
  const existing = p.existingPassive ?? 0
  let balance = p.initial
  const g = p.growthRate / 12
  for (let m = 0; m <= (p.maxYears ?? 100) * 12; m++) {
    if (existing + portfolioIncome(balance, p.yieldRate) >= p.expenses) return m
    balance = (balance + p.monthly) * (1 + g)
  }
  return Infinity
}

/** Balance after `months` of the same growth used by freedomMonths. */
export function balanceAfter(initial: number, monthly: number, growthRate: number, months: number): number {
  let b = initial
  for (let m = 0; m < months; m++) b = (b + monthly) * (1 + growthRate / 12)
  return b
}

/** Invested capital needed so that its income pays a recurring monthly cost. */
export function capitalNeeded(monthlyCost: number, yieldRate: number): number {
  return yieldRate > 0 ? (monthlyCost * 12) / yieldRate : Infinity
}

export function freedomDate(months: number, from = new Date()): Date | null {
  if (!Number.isFinite(months)) return null
  return new Date(from.getFullYear(), from.getMonth() + months, 1)
}
