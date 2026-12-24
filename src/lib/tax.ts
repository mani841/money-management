// Simplified US federal income tax math. Ignores state tax, AMT, NIIT, credits and phase-outs.
import { CURRENT_TAX_YEAR, type Bracket, type TaxYear } from '../data/tax/2026'
import type { FilingStatus } from '../store/usePlanStore'

function applyBrackets(income: number, brackets: Bracket[]): number {
  let tax = 0
  let floor = 0
  for (const b of brackets) {
    if (income <= floor) break
    tax += (Math.min(income, b.upTo) - floor) * b.rate
    floor = b.upTo
  }
  return tax
}

/** Ordinary federal income tax on *taxable* income (after deductions). */
export function federalTax(taxableIncome: number, status: FilingStatus, year: TaxYear = CURRENT_TAX_YEAR): number {
  return applyBrackets(Math.max(0, taxableIncome), year.brackets[status])
}

/** Marginal ordinary rate at a given taxable income. */
export function marginalRate(taxableIncome: number, status: FilingStatus, year: TaxYear = CURRENT_TAX_YEAR): number {
  const ti = Math.max(0, taxableIncome)
  return year.brackets[status].find((b) => ti < b.upTo)?.rate ?? year.brackets[status].at(-1)!.rate
}

/** Gross income → taxable income using the standard deduction and pre-tax contributions. */
export function taxableIncome(gross: number, status: FilingStatus, preTax = 0, year: TaxYear = CURRENT_TAX_YEAR): number {
  return Math.max(0, gross - preTax - year.standardDeduction[status])
}

export const effectiveRate = (tax: number, gross: number) => (gross > 0 ? tax / gross : 0)

/**
 * Federal tax on a capital gain, stacked on top of other taxable income.
 * Held more than 365 days → long-term rates (0/15/20%); otherwise taxed as ordinary income.
 */
export function capitalGainsTax(
  gain: number,
  holdingDays: number,
  otherTaxableIncome: number,
  status: FilingStatus,
  year: TaxYear = CURRENT_TAX_YEAR,
): number {
  if (gain <= 0) return 0
  if (holdingDays <= 365) {
    return federalTax(otherTaxableIncome + gain, status, year) - federalTax(otherTaxableIncome, status, year)
  }
  const cg = year.capitalGains[status]
  return applyBrackets(otherTaxableIncome + gain, cg) - applyBrackets(otherTaxableIncome, cg)
}

export const isLongTerm = (holdingDays: number) => holdingDays > 365

/** Exact federal tax saved by a pre-tax contribution (401k, traditional IRA, HSA). */
export function contributionSavings(amount: number, gross: number, status: FilingStatus, otherPreTax = 0): number {
  const before = federalTax(taxableIncome(gross, status, otherPreTax), status)
  const after = federalTax(taxableIncome(gross, status, otherPreTax + amount), status)
  return before - after
}
