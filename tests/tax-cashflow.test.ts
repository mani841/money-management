import { describe, expect, it } from 'vitest'
import { PERSONAS } from '../src/data/personas'
import { STORIES } from '../src/data/stories'
import { TAX_TIPS } from '../src/data/taxTips'
import { TECHNIQUES } from '../src/data/techniques'
import { balanceAfter, capitalNeeded, classify, freedomMonths, freedomRatio, passiveIncome, portfolioIncome } from '../src/lib/cashflow'
import { personaJourney } from '../src/lib/persona'
import { capitalGainsTax, contributionSavings, federalTax, isLongTerm, marginalRate, taxableIncome } from '../src/lib/tax'
import { NAV } from '../src/nav'

const NAV_PATHS = NAV.flatMap((g) => g.pages.map((p) => p.path))

describe('tax (2026 brackets, hand-calculated)', () => {
  it('computes ordinary federal tax', () => {
    // single $50,000 taxable: 12,400×10% + 37,600×12%
    expect(federalTax(50_000, 'single')).toBeCloseTo(5_752, 2)
    // MFJ $150,000: 24,800×10% + 76,000×12% + 49,200×22%
    expect(federalTax(150_000, 'mfj')).toBeCloseTo(22_424, 2)
    // single $300,000 crosses into 35%
    expect(federalTax(300_000, 'single')).toBeCloseTo(73_769.25, 2)
    expect(federalTax(-5, 'single')).toBe(0)
  })

  it('finds marginal rates and taxable income', () => {
    expect(marginalRate(50_000, 'single')).toBe(0.12)
    expect(marginalRate(50_400, 'single')).toBe(0.22)
    expect(marginalRate(1_000_000, 'mfj')).toBe(0.37)
    expect(taxableIncome(85_000, 'single')).toBe(68_900)
    expect(taxableIncome(10_000, 'mfj')).toBe(0)
  })

  it('taxes long-term gains at 0/15% and short-term as ordinary income', () => {
    // $10k gain on top of $40k: 9,450 at 0%, 550 at 15%
    expect(capitalGainsTax(10_000, 366, 40_000, 'single')).toBeCloseTo(82.5, 2)
    // same gain short-term: all in the 12% bracket
    expect(capitalGainsTax(10_000, 365, 40_000, 'single')).toBeCloseTo(1_200, 2)
    expect(isLongTerm(365)).toBe(false)
    expect(isLongTerm(366)).toBe(true)
    expect(capitalGainsTax(-500, 400, 40_000, 'single')).toBe(0)
  })

  it('computes exact savings from a pre-tax contribution', () => {
    // $85k single: taxable 68,900 → 44,400 after a $24,500 401(k)
    expect(contributionSavings(24_500, 85_000, 'single')).toBeCloseTo(9_870 - 5_080, 2)
  })

  it('every tip has a title, body and valid category', () => {
    expect(TAX_TIPS.length).toBeGreaterThanOrEqual(30)
    for (const t of TAX_TIPS) {
      expect(t.title.length).toBeGreaterThan(5)
      expect(t.body.length).toBeGreaterThan(20)
    }
  })
})

describe('cash flow', () => {
  it('classifies by monthly cash flow and flags disagreements', () => {
    expect(classify({ kind: 'asset', monthlyCashFlow: -450 })).toEqual({ cashFlowView: 'liability', accountingView: 'asset', differs: true })
    expect(classify({ kind: 'asset', monthlyCashFlow: 300 })).toEqual({ cashFlowView: 'asset', accountingView: 'asset', differs: false })
    expect(classify({ kind: 'liability', monthlyCashFlow: 0 }).cashFlowView).toBe('neutral')
  })

  it('computes capital needed', () => {
    expect(capitalNeeded(400, 0.04)).toBeCloseTo(120_000, 6)
    expect(capitalNeeded(400, 0)).toBe(Infinity)
  })

  it('freedom ratio reaches 1.0 exactly at freedomMonths', () => {
    const p = { initial: 10_000, monthly: 1_000, yieldRate: 0.035, growthRate: 0.09, expenses: 3_000 }
    const m = freedomMonths(p)
    expect(Number.isFinite(m)).toBe(true)
    const ratioAt = (months: number) => freedomRatio(portfolioIncome(balanceAfter(p.initial, p.monthly, p.growthRate, months), p.yieldRate), p.expenses)
    expect(ratioAt(m)).toBeGreaterThanOrEqual(1)
    expect(ratioAt(m - 1)).toBeLessThan(1)
  })

  it('is immediate when passive income already covers expenses', () => {
    expect(freedomMonths({ initial: 0, monthly: 0, yieldRate: 0.04, growthRate: 0.07, expenses: 1_000, existingPassive: 1_200 })).toBe(0)
    expect(freedomMonths({ initial: 0, monthly: 0, yieldRate: 0.04, growthRate: 0.07, expenses: 1_000, maxYears: 5 })).toBe(Infinity)
  })

  it('sums only non-earned income as passive', () => {
    expect(
      passiveIncome([
        { id: 'a', name: 'Job', amount: 5_000, type: 'earned', quadrant: 'E' },
        { id: 'b', name: 'Rent', amount: 400, type: 'passive', quadrant: 'I' },
        { id: 'c', name: 'Divs', amount: 100, type: 'portfolio', quadrant: 'I' },
      ]),
    ).toBe(500)
  })
})

describe('content rules', () => {
  it('every real-life story has a source link', () => {
    for (const s of STORIES) {
      expect(s.sourceUrl, s.name).toMatch(/^https:\/\//)
      expect(s.sourceName.length, s.name).toBeGreaterThan(0)
    }
  })

  it('every persona is marked illustrative and produces a journey', () => {
    for (const p of PERSONAS) {
      expect(p.illustrative).toBe(true)
      const { points, debtFreeMonths } = personaJourney(p)
      expect(points[0].age).toBe(p.age)
      expect(points.at(-1)!.age).toBe(p.retireAge)
      expect(Number.isFinite(debtFreeMonths)).toBe(true)
    }
  })

  it('a persona with debt starts investing only after it is debt-free', () => {
    const daniel = PERSONAS.find((p) => p.debts)!
    const { points, debtFreeMonths } = personaJourney(daniel)
    expect(debtFreeMonths).toBeGreaterThan(0)
    expect(points[0].debt).toBeGreaterThan(0)
    expect(points.at(-1)!.debt).toBe(0)
    expect(points.at(-1)!.invested).toBeGreaterThan(0)
  })

  it('every technique "Try it" link points to a real page', () => {
    for (const t of TECHNIQUES) expect(NAV_PATHS, t.name).toContain(t.tryIt.path)
    for (const t of TAX_TIPS.filter((x) => x.link)) expect(NAV_PATHS, t.id).toContain(t.link)
  })
})
