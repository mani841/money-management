import { describe, expect, it } from 'vitest'
import { GLOSSARY } from '../src/data/glossary'
import { toCsv } from '../src/lib/exportCsv'
import { futureValue, totalValue } from '../src/lib/finance'
import { monteCarlo, mulberry32, percentile } from '../src/lib/montecarlo'

describe('monte carlo', () => {
  it('is reproducible for the same seed', () => {
    const a = mulberry32(7)
    const b = mulberry32(7)
    expect([a(), a(), a()]).toEqual([b(), b(), b()])
  })

  it('collapses to the deterministic projection with zero volatility', () => {
    const r = monteCarlo({ initial: 10_000, monthly: 300, rate: 0.07, volatility: 0, years: 20, runs: 50 })
    expect(r.final.p10).toBeCloseTo(totalValue(10_000, 300, 0.07, 20), 4)
    expect(r.final.p90).toBeCloseTo(r.final.p10, 6)
    expect(r.probBelowContributed).toBe(0)
  })

  it('has a median close to the deterministic projection', () => {
    const r = monteCarlo({ initial: 10_000, monthly: 0, rate: 0.1, volatility: 0.16, years: 20, runs: 4000, seed: 1 })
    const expected = futureValue(10_000, 0.1, 20)
    expect(Math.abs(r.final.p50 / expected - 1)).toBeLessThan(0.05)
    expect(r.final.p10).toBeLessThan(r.final.p50)
    expect(r.final.p90).toBeGreaterThan(r.final.p50)
    expect(r.bands).toHaveLength(21)
  })

  it('more volatility widens the range', () => {
    const lo = monteCarlo({ initial: 10_000, monthly: 0, rate: 0.08, volatility: 0.05, years: 10, runs: 1000 })
    const hi = monteCarlo({ initial: 10_000, monthly: 0, rate: 0.08, volatility: 0.3, years: 10, runs: 1000 })
    expect(hi.final.p90 - hi.final.p10).toBeGreaterThan(lo.final.p90 - lo.final.p10)
    expect(hi.probBelowContributed).toBeGreaterThan(lo.probBelowContributed)
  })

  it('interpolates percentiles', () => {
    expect(percentile([0, 10], 0.5)).toBe(5)
    expect(percentile([1, 2, 3, 4, 5], 0.1)).toBeCloseTo(1.4)
  })
})

describe('csv export', () => {
  it('escapes commas, quotes, newlines and formula-like text', () => {
    const csv = toCsv(
      [{ a: 'Hello, "world"', b: -12.5, c: '=SUM(A1)' }, { a: 'two\nlines', b: 0, c: null }],
      [
        { header: 'A', value: (r) => r.a },
        { header: 'B', value: (r) => r.b },
        { header: 'C', value: (r) => r.c },
      ],
    )
    expect(csv).toBe('A,B,C\r\n"Hello, ""world""",-12.5,\'=SUM(A1)\r\n"two\nlines",0,')
  })
})

describe('glossary', () => {
  it('has a definition for every term', () => {
    for (const [id, g] of Object.entries(GLOSSARY)) {
      expect(g.term.length, id).toBeGreaterThan(1)
      expect(g.def.length, id).toBeGreaterThan(20)
    }
  })
})
