import { describe, expect, it } from 'vitest'
import { ALLOCATIONS, blendedReturn, MAX_SCORE, profileFromScore } from '../src/lib/allocation'
import { payFirst, payoff } from '../src/lib/debt'
import {
  cagr,
  futureValue,
  milestones,
  monthsToGoal,
  projectSeries,
  realValue,
  requiredMonthly,
  sipFutureValue,
  totalValue,
} from '../src/lib/finance'

describe('finance', () => {
  it('compounds a lump sum', () => {
    expect(futureValue(10_000, 0.1, 10)).toBeCloseTo(27_070.41, 1) // monthly
    expect(futureValue(10_000, 0.1, 10, 1)).toBeCloseTo(25_937.42, 1) // annual
  })

  it('computes SIP future value (annuity due)', () => {
    // $100/mo, 12%/yr, 10 yrs → known value ≈ 23,233.91
    expect(sipFutureValue(100, 0.12, 10)).toBeCloseTo(23_233.91, 1)
    expect(sipFutureValue(100, 0, 2)).toBe(2400)
  })

  it('solves the required monthly amount consistently', () => {
    const m = requiredMonthly(100_000, 10_000, 0.08, 10)
    expect(totalValue(10_000, m, 0.08, 10)).toBeCloseTo(100_000, 2)
    expect(requiredMonthly(1_000, 10_000, 0.05, 5)).toBe(0)
  })

  it('finds months to goal', () => {
    expect(monthsToGoal(10_000, 10_000, 0, 0.1)).toBe(0)
    expect(monthsToGoal(20_000, 10_000, 0, 0)).toBe(Infinity)
    const months = monthsToGoal(1_000_000, 10_000, 500, 0.1)
    expect(months).toBeGreaterThan(25 * 12) // ≈ 27 years
    expect(months).toBeLessThan(30 * 12)
  })

  it('projects a series matching totalValue', () => {
    const s = projectSeries(10_000, 300, 0.07, 20)
    expect(s).toHaveLength(21)
    expect(s[20].value).toBeCloseTo(totalValue(10_000, 300, 0.07, 20), 4)
    expect(s[20].contributed).toBe(10_000 + 300 * 240)
  })

  it('adjusts for inflation and computes CAGR', () => {
    expect(realValue(1_340.1, 0.03, 10)).toBeCloseTo(997.2, 0)
    expect(cagr(10_000, 20_000, 7.2725)).toBeCloseTo(0.1, 3)
  })

  it('orders milestones', () => {
    const ms = milestones(10_000, 500, 0.1)
    const months = ms.map((m) => m.months)
    expect([...months].sort((a, b) => a - b)).toEqual(months)
  })
})

describe('allocation', () => {
  it('weights sum to 1', () => {
    for (const slices of Object.values(ALLOCATIONS)) {
      expect(slices.reduce((s, x) => s + x.weight, 0)).toBeCloseTo(1, 10)
    }
  })
  it('maps scores to profiles', () => {
    expect(profileFromScore(0)).toBe('Conservative')
    expect(profileFromScore(MAX_SCORE)).toBe('Aggressive')
    expect(profileFromScore(MAX_SCORE * 0.55)).toBe('Moderate')
  })
  it('blends returns', () => {
    expect(blendedReturn([{ instrumentId: 'a', weight: 0.5 }, { instrumentId: 'b', weight: 0.5 }], { a: 0.1, b: 0.04 })).toBeCloseTo(0.07)
  })
})

describe('debt', () => {
  const debts = [
    { id: '1', name: 'Card', balance: 4000, apr: 0.22, minPayment: 120 },
    { id: '2', name: 'Car', balance: 2000, apr: 0.06, minPayment: 100 },
  ]
  it('flags expensive debt', () => {
    expect(payFirst(0.22, 0.1)).toBe(true)
    expect(payFirst(0.04, 0.1)).toBe(false)
  })
  it('avalanche costs no more interest than snowball', () => {
    const a = payoff(debts, 200, 'avalanche')
    const s = payoff(debts, 200, 'snowball')
    expect(a.order[0]).toBe('Card')
    expect(s.order[0]).toBe('Car')
    expect(a.totalInterest).toBeLessThanOrEqual(s.totalInterest)
    expect(Number.isFinite(a.months)).toBe(true)
  })
  it('reports never paying off when payments are below interest', () => {
    const r = payoff([{ id: 'x', name: 'X', balance: 10_000, apr: 0.3, minPayment: 50 }], 0, 'avalanche')
    expect(r.months).toBe(Infinity)
  })
})
