// Historical simulations on monthly adjusted prices (dividends reinvested).
import type { PricePoint } from './market'

export interface ValuePoint {
  month: string
  value: number
}

export interface SimPoint extends ValuePoint {
  contributed: number
}

export function monthDiff(a: string, b: string): number {
  const [ya, ma] = a.split('-').map(Number)
  const [yb, mb] = b.split('-').map(Number)
  return (yb - ya) * 12 + (mb - ma)
}

const fromMonth = (prices: PricePoint[], month: string) => prices.filter((p) => p.month >= month)

/** Invest `amount` at the start month, then `monthly` each following month. */
export function simulate(prices: PricePoint[], amount: number, monthly: number, startMonth: string): SimPoint[] {
  const ps = fromMonth(prices, startMonth)
  if (!ps.length) return []
  let shares = amount / ps[0].price
  let contributed = amount
  return ps.map((p, i) => {
    if (i > 0 && monthly > 0) {
      shares += monthly / p.price
      contributed += monthly
    }
    return { month: p.month, value: shares * p.price, contributed }
  })
}

export interface LumpVsDca {
  points: { month: string; lump: number; dca: number }[]
  lumpEnd: number
  dcaEnd: number
}

/**
 * All-at-once vs spreading `amount` evenly over `months` purchases. Uninvested DCA cash earns `cashRate`.
 * Compared over `horizon` months (default: all available data).
 */
export function lumpVsDca(prices: PricePoint[], amount: number, months: number, startMonth: string, cashRate = 0, horizon?: number): LumpVsDca {
  let ps = fromMonth(prices, startMonth)
  if (horizon !== undefined) ps = ps.slice(0, horizon + 1)
  if (!ps.length) return { points: [], lumpEnd: 0, dcaEnd: 0 }
  const lumpShares = amount / ps[0].price
  const per = amount / Math.max(1, months)
  let cash = amount
  let shares = 0
  const points = ps.map((p, i) => {
    if (i < months) {
      shares += per / p.price
      cash -= per
    }
    const point = { month: p.month, lump: lumpShares * p.price, dca: shares * p.price + cash }
    cash *= 1 + cashRate / 12
    return point
  })
  const last = points.at(-1)!
  return { points, lumpEnd: last.lump, dcaEnd: last.dca }
}

/** For every possible start month, how often did lump sum beat DCA after `horizon` months? */
export function lumpWinRate(prices: PricePoint[], months: number, horizon: number, cashRate = 0): { wins: number; total: number } {
  let wins = 0
  let total = 0
  for (let i = 0; i + horizon < prices.length; i++) {
    const r = lumpVsDca(prices, 1, months, prices[i].month, cashRate, horizon)
    total++
    if (r.lumpEnd > r.dcaEnd) wins++
  }
  return { wins, total }
}

export interface Drawdown {
  drawdown: number // negative, e.g. -0.5
  peakMonth: string
  troughMonth: string
  recoveryMonth: string | null
}

export function maxDrawdown(series: ValuePoint[]): Drawdown | null {
  if (series.length < 2) return null
  let peak = series[0]
  let worst: Drawdown = { drawdown: 0, peakMonth: peak.month, troughMonth: peak.month, recoveryMonth: null }
  for (const p of series) {
    if (p.value > peak.value) peak = p
    const dd = p.value / peak.value - 1
    if (dd < worst.drawdown) worst = { drawdown: dd, peakMonth: peak.month, troughMonth: p.month, recoveryMonth: null }
  }
  const peakValue = series.find((p) => p.month === worst.peakMonth)!.value
  worst.recoveryMonth = series.find((p) => p.month > worst.troughMonth && p.value >= peakValue)?.month ?? null
  return worst
}

/**
 * Monthly-rebalanced blend of several price series. Keys in `fixedRates` are treated as cash-like
 * holdings earning a fixed annual rate. Only months present in every series are used.
 */
export function blend(series: Record<string, PricePoint[]>, weights: Record<string, number>, fixedRates: Record<string, number> = {}): ValuePoint[] {
  const keys = Object.keys(weights).filter((k) => weights[k] > 0)
  const priced = keys.filter((k) => !(k in fixedRates))
  if (!priced.length) return []
  const maps = Object.fromEntries(priced.map((k) => [k, new Map((series[k] ?? []).map((p) => [p.month, p.price]))]))
  const months = (series[priced[0]] ?? []).map((p) => p.month).filter((m) => priced.every((k) => maps[k].has(m)))
  const totalW = keys.reduce((s, k) => s + weights[k], 0)
  const out: ValuePoint[] = []
  let value = 1
  months.forEach((m, i) => {
    if (i > 0) {
      const prev = months[i - 1]
      let r = 0
      for (const k of keys) {
        const w = weights[k] / totalW
        r += k in fixedRates ? w * (fixedRates[k] / 12) : w * (maps[k].get(m)! / maps[k].get(prev)! - 1)
      }
      value *= 1 + r
    }
    out.push({ month: m, value })
  })
  return out
}

export interface CrashWindow {
  id: string
  name: string
  start: string // month before the fall (pre-crash peak area)
  end: string // approximate market bottom
}

export const CRASHES: CrashWindow[] = [
  { id: 'gfc', name: '2008 financial crisis', start: '2007-10', end: '2009-02' },
  { id: 'covid', name: '2020 COVID crash', start: '2020-01', end: '2020-03' },
  { id: 'bear22', name: '2022 bear market', start: '2021-12', end: '2022-09' },
]

export interface StressResult {
  window: CrashWindow
  fall: number // worst value inside the window vs start
  troughMonth: string
  monthsToRecover: number | null // from trough back to the starting value
}

export function stressTest(series: ValuePoint[], w: CrashWindow): StressResult | null {
  const start = series.find((p) => p.month === w.start)
  if (!start) return null
  const inside = series.filter((p) => p.month >= w.start && p.month <= w.end)
  if (!inside.length || inside.at(-1)!.month !== w.end) return null
  const trough = inside.reduce((a, b) => (b.value < a.value ? b : a))
  const rec = series.find((p) => p.month > trough.month && p.value >= start.value)
  return {
    window: w,
    fall: trough.value / start.value - 1,
    troughMonth: trough.month,
    monthsToRecover: rec ? monthDiff(trough.month, rec.month) : null,
  }
}

/** Compound annual growth rate of a price series between two months. */
export function seriesCagr(series: ValuePoint[]): number {
  if (series.length < 2) return 0
  const years = monthDiff(series[0].month, series.at(-1)!.month) / 12
  return years > 0 ? Math.pow(series.at(-1)!.value / series[0].value, 1 / years) - 1 : 0
}
