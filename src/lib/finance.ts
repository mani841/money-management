// Core money math. All rates are annual decimals (0.07 = 7%).

/** Lump sum compounded n times per year. */
export function futureValue(principal: number, rate: number, years: number, n = 12): number {
  return principal * Math.pow(1 + rate / n, n * years)
}

/** Future value of a monthly contribution made at the start of each month (annuity due). */
export function sipFutureValue(monthly: number, rate: number, years: number): number {
  const m = Math.round(years * 12)
  const i = rate / 12
  if (i === 0) return monthly * m
  return monthly * ((Math.pow(1 + i, m) - 1) / i) * (1 + i)
}

/** Lump sum + monthly contributions, after an annual fee drag. */
export function totalValue(
  initial: number,
  monthly: number,
  rate: number,
  years: number,
  feeRate = 0,
): number {
  const r = rate - feeRate
  return futureValue(initial, r, years) + sipFutureValue(monthly, r, years)
}

/** Monthly contribution needed to reach `goal` from `initial` in `years`. */
export function requiredMonthly(goal: number, initial: number, rate: number, years: number): number {
  const remaining = goal - futureValue(initial, rate, years)
  if (remaining <= 0) return 0
  const perDollar = sipFutureValue(1, rate, years)
  return perDollar > 0 ? remaining / perDollar : Infinity
}

/** Months needed to reach `goal`; returns Infinity if not reached within `maxYears`. */
export function monthsToGoal(
  goal: number,
  initial: number,
  monthly: number,
  rate: number,
  maxYears = 100,
): number {
  const i = rate / 12
  let balance = initial
  for (let month = 0; month <= maxYears * 12; month++) {
    if (balance >= goal) return month
    balance = (balance + monthly) * (1 + i)
  }
  return Infinity
}

/** Convert a future nominal amount to today's dollars. */
export function realValue(nominal: number, inflation: number, years: number): number {
  return nominal / Math.pow(1 + inflation, years)
}

/** Compound annual growth rate. */
export function cagr(start: number, end: number, years: number): number {
  if (start <= 0 || years <= 0) return 0
  return Math.pow(end / start, 1 / years) - 1
}

export interface YearPoint {
  year: number
  value: number
  contributed: number
}

/** Year-by-year balance for charts (monthly compounding, contributions at month start). */
export function projectSeries(
  initial: number,
  monthly: number,
  rate: number,
  years: number,
  feeRate = 0,
): YearPoint[] {
  const i = (rate - feeRate) / 12
  const out: YearPoint[] = [{ year: 0, value: initial, contributed: initial }]
  let balance = initial
  let contributed = initial
  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) {
      balance = (balance + monthly) * (1 + i)
      contributed += monthly
    }
    out.push({ year: y, value: balance, contributed })
  }
  return out
}

export interface Milestone {
  target: number
  months: number
}

/** When the balance crosses each milestone. */
export function milestones(
  initial: number,
  monthly: number,
  rate: number,
  targets = [100_000, 250_000, 500_000, 1_000_000],
): Milestone[] {
  return targets.map((target) => ({ target, months: monthsToGoal(target, initial, monthly, rate) }))
}

/** Simple after-tax ending values for taxable vs Roth vs traditional accounts. */
export function afterTaxComparison(
  initial: number,
  monthly: number,
  rate: number,
  years: number,
  opts: { capGainsRate: number; dividendYield: number; dividendTaxRate: number; retirementIncomeRate: number },
) {
  const contributed = initial + monthly * 12 * years
  // Taxable: dividends taxed yearly (drag), gains taxed at sale.
  const drag = opts.dividendYield * opts.dividendTaxRate
  const taxableGross = totalValue(initial, monthly, rate - drag, years)
  const taxable = taxableGross - Math.max(0, taxableGross - contributed) * opts.capGainsRate
  const gross = totalValue(initial, monthly, rate, years)
  return {
    taxable,
    roth: gross,
    traditional: gross * (1 - opts.retirementIncomeRate),
    contributed,
  }
}

export const usd = (v: number, digits = 0) =>
  Number.isFinite(v)
    ? v.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: digits })
    : '—'

export const pct = (v: number, digits = 1) => `${(v * 100).toFixed(digits)}%`

export function formatMonths(months: number): string {
  if (!Number.isFinite(months)) return 'not reached'
  const y = Math.floor(months / 12)
  const m = months % 12
  return [y ? `${y} yr` : '', m ? `${m} mo` : ''].filter(Boolean).join(' ') || 'now'
}
