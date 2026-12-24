import { describe, expect, it } from 'vitest'
import { blend, lumpVsDca, lumpWinRate, maxDrawdown, monthDiff, seriesCagr, simulate, stressTest } from '../src/lib/backtest'
import { harvestCandidates, longTermSoon } from '../src/lib/harvest'
import { MarketError, parseMonthly, parseQuote, type PricePoint } from '../src/lib/market'
import { rebalance } from '../src/lib/rebalance'
import type { Lot } from '../src/store/usePlanStore'

/** Build monthly points from a list of prices starting at `start` (YYYY-MM). */
function series(start: string, prices: number[]): PricePoint[] {
  const [y0, m0] = start.split('-').map(Number)
  return prices.map((price, i) => {
    const y = y0 + Math.floor((m0 - 1 + i) / 12)
    const m = ((m0 - 1 + i) % 12) + 1
    const month = `${y}-${String(m).padStart(2, '0')}`
    return { month, date: `${month}-28`, price }
  })
}

describe('market parsing (Alpha Vantage format)', () => {
  it('parses monthly adjusted series in ascending order using adjusted close', () => {
    const json = {
      'Meta Data': { '2. Symbol': 'IBM' },
      'Monthly Adjusted Time Series': {
        '2026-12-23': { '4. close': '280.08', '5. adjusted close': '280.08', '7. dividend amount': '0.0000' },
        '2026-11-28': { '4. close': '250.00', '5. adjusted close': '248.50', '7. dividend amount': '1.6700' },
      },
    }
    expect(parseMonthly(json)).toEqual([
      { date: '2026-11-28', month: '2026-11', price: 248.5 },
      { date: '2026-12-23', month: '2026-12', price: 280.08 },
    ])
  })

  it('parses a global quote', () => {
    const q = parseQuote({ 'Global Quote': { '01. symbol': 'IBM', '05. price': '280.0800', '07. latest trading day': '2026-12-23', '09. change': '-0.6800', '10. change percent': '-0.2422%' } })
    expect(q).toEqual({ symbol: 'IBM', price: 280.08, change: -0.68, changePercent: -0.002422, day: '2026-12-23' })
  })

  it('turns provider messages into friendly errors', () => {
    expect(() => parseMonthly({ Information: 'The **demo** API key is for demo purposes only.' })).toThrow(/only works for IBM/)
    expect(() => parseQuote({ Note: 'Thank you for using Alpha Vantage! Our standard API rate limit is 25 requests per day.' })).toThrow(/limit/)
    expect(() => parseQuote({ 'Error Message': 'Invalid API call.' })).toThrow(MarketError)
    expect(() => parseQuote({ 'Global Quote': {} })).toThrow(/not found/)
  })
})

describe('backtest', () => {
  it('counts months between dates', () => {
    expect(monthDiff('2020-01', '2021-03')).toBe(14)
  })

  it('simulates lump sum plus monthly buys', () => {
    const flat = simulate(series('2020-01', [10, 10, 10, 10]), 1000, 100, '2020-01')
    expect(flat.at(-1)).toMatchObject({ value: 1300, contributed: 1300 })
    const doubled = simulate(series('2020-01', [10, 20]), 1000, 0, '2020-01')
    expect(doubled.at(-1)!.value).toBe(2000)
    expect(simulate(series('2020-01', [10]), 1000, 0, '2030-01')).toEqual([])
  })

  it('lump sum wins in a rising market and DCA wins in a falling one', () => {
    const up = lumpVsDca(series('2020-01', [10, 11, 12, 13, 14]), 1200, 4, '2020-01')
    expect(up.lumpEnd).toBeGreaterThan(up.dcaEnd)
    const down = lumpVsDca(series('2020-01', [10, 9, 8, 7, 6]), 1200, 4, '2020-01')
    expect(down.dcaEnd).toBeGreaterThan(down.lumpEnd)
    // after all purchases, flat prices → both end with the full amount at full investment
    const flat = lumpVsDca(series('2020-01', [10, 10, 10, 10]), 1200, 3, '2020-01')
    expect(flat.dcaEnd).toBeCloseTo(1200, 6)
  })

  it('computes a historical lump-sum win rate', () => {
    const r = lumpWinRate(series('2020-01', [10, 11, 12, 13, 14, 15, 16]), 3, 3)
    expect(r).toEqual({ wins: 4, total: 4 })
  })

  it('finds max drawdown and recovery', () => {
    const s = [100, 120, 60, 90, 130].map((value, i) => ({ month: `2020-0${i + 1}`, value }))
    expect(maxDrawdown(s)).toEqual({ drawdown: -0.5, peakMonth: '2020-02', troughMonth: '2020-03', recoveryMonth: '2020-05' })
    const never = [100, 50, 60].map((value, i) => ({ month: `2020-0${i + 1}`, value }))
    expect(maxDrawdown(never)!.recoveryMonth).toBeNull()
  })

  it('blends series with monthly rebalancing and cash', () => {
    const a = series('2020-01', [100, 110, 121])
    const b = series('2020-01', [50, 50, 50])
    const mix = blend({ A: a, B: b }, { A: 0.5, B: 0.5 })
    expect(mix.map((p) => +p.value.toFixed(6))).toEqual([1, 1.05, 1.1025])
    const withCash = blend({ A: a }, { A: 0.5, cash: 0.5 }, { cash: 0.12 })
    expect(withCash[1].value).toBeCloseTo(1 + 0.5 * 0.1 + 0.5 * 0.01, 10)
    // only months present in every series are used
    expect(blend({ A: a, C: series('2020-02', [1, 1]) }, { A: 0.5, C: 0.5 }).map((p) => p.month)).toEqual(['2020-02', '2020-03'])
  })

  it('stress-tests a crash window', () => {
    const s = series('2007-10', [100, 90, 70, 60, 80, 100, 110]).map((p) => ({ month: p.month, value: p.price }))
    const r = stressTest(s, { id: 'x', name: 'x', start: '2007-10', end: '2008-02' })
    expect(r).toMatchObject({ fall: -0.4, troughMonth: '2008-01', monthsToRecover: 2 })
    expect(stressTest(s, { id: 'y', name: 'y', start: '1999-01', end: '1999-06' })).toBeNull()
  })

  it('computes CAGR of a series', () => {
    const s = [{ month: '2010-01', value: 1 }, { month: '2020-01', value: 2 }]
    expect(seriesCagr(s)).toBeCloseTo(Math.pow(2, 1 / 10) - 1, 10)
  })
})

describe('rebalance', () => {
  it('moves a 70/30 portfolio back to 60/40', () => {
    const rows = rebalance({ total: 7_000, bonds: 3_000 }, [{ instrumentId: 'total', weight: 0.6 }, { instrumentId: 'bonds', weight: 0.4 }])
    const stocks = rows.find((r) => r.assetClass === 'total')!
    const bonds = rows.find((r) => r.assetClass === 'bonds')!
    expect(stocks.action).toBe('sell')
    expect(stocks.amount).toBeCloseTo(-1_000, 6)
    expect(bonds.action).toBe('buy')
    expect(bonds.amount).toBeCloseTo(1_000, 6)
  })

  it('holds when drift is within the threshold and sells classes not in the target', () => {
    const rows = rebalance({ total: 6_200, bonds: 3_800, gold: 0 }, [{ instrumentId: 'total', weight: 0.6 }, { instrumentId: 'bonds', weight: 0.4 }])
    expect(rows.find((r) => r.assetClass === 'total')!.action).toBe('hold')
    const extra = rebalance({ total: 5_000, crypto: 5_000 }, [{ instrumentId: 'total', weight: 1 }])
    expect(extra.find((r) => r.assetClass === 'crypto')).toMatchObject({ action: 'sell', amount: -5_000 })
  })
})

describe('tax lots', () => {
  const today = new Date('2026-12-24T12:00:00')
  const lot = (p: Partial<Lot>): Lot => ({ id: Math.random().toString(), ticker: 'VTI', shares: 10, costPerShare: 100, buyDate: '2026-01-02', account: 'taxable', assetClass: 'total', ...p })

  it('finds harvestable losses and flags wash-sale risk', () => {
    const lots = [lot({ id: 'a', ticker: 'XYZ', costPerShare: 100 }), lot({ id: 'b', ticker: 'XYZ', buyDate: '2026-12-10', account: 'roth', costPerShare: 80 }), lot({ id: 'c', ticker: 'VTI', costPerShare: 100 })]
    const c = harvestCandidates(lots, { XYZ: 80, VTI: 120 }, today, 0.22)
    expect(c).toHaveLength(1) // roth lot and gaining lot excluded
    expect(c[0].gain).toBe(-200)
    expect(c[0].estTaxSaved).toBeCloseTo(44, 6) // short-term → marginal rate
    expect(c[0].washSaleRisk).toMatch(/roth/)
  })

  it('values long-term losses at 15%', () => {
    const c = harvestCandidates([lot({ buyDate: '2024-01-01' })], { VTI: 90 }, today, 0.32)
    expect(c[0].longTerm).toBe(true)
    expect(c[0].estTaxSaved).toBeCloseTo(15, 6)
  })

  it('shows lots about to turn long-term and the tax saved by waiting', () => {
    const s = longTermSoon([lot({ buyDate: '2026-02-01' }), lot({ buyDate: '2026-11-01' })], { VTI: 200 }, today, 60_000, 'single')
    expect(s).toHaveLength(1)
    expect(s[0].daysToLongTerm).toBeGreaterThan(0)
    expect(s[0].taxIfSoldNow).toBeCloseTo(1_000 * 0.22, 6) // $1,000 gain in the 22% bracket
    expect(s[0].taxIfWait).toBeCloseTo(1_000 * 0.15, 6)
  })
})
