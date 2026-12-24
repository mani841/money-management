// Monte Carlo projections: many random market paths instead of one smooth line.
// Monthly log-returns are drawn from a normal distribution whose median matches the
// deterministic projection (rate compounded monthly), with the instrument's volatility.

/** Small seeded PRNG so results are stable between renders and testable. */
export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function normal(rand: () => number): number {
  // Box–Muller
  const u = 1 - rand()
  const v = rand()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

export interface MonteCarloInput {
  initial: number
  monthly: number
  rate: number // expected annual return
  volatility: number // annual standard deviation
  years: number
  feeRate?: number
  runs?: number
  seed?: number
}

export interface BandPoint {
  year: number
  p10: number
  p50: number
  p90: number
  contributed: number
}

export interface MonteCarloResult {
  bands: BandPoint[]
  final: { p10: number; p50: number; p90: number }
  probBelowContributed: number // chance of ending with less than you put in
}

export function percentile(sorted: number[], p: number): number {
  if (!sorted.length) return 0
  const idx = (sorted.length - 1) * p
  const lo = Math.floor(idx)
  const hi = Math.ceil(idx)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo)
}

export function monteCarlo(input: MonteCarloInput): MonteCarloResult {
  const { initial, monthly, years, runs = 1000, seed = 42 } = input
  const r = input.rate - (input.feeRate ?? 0)
  const mu = Math.log(1 + r / 12)
  const sd = input.volatility / Math.sqrt(12)
  const rand = mulberry32(seed)

  const byYear: number[][] = Array.from({ length: years + 1 }, () => new Array<number>(runs))
  for (let k = 0; k < runs; k++) {
    let balance = initial
    byYear[0][k] = balance
    for (let y = 1; y <= years; y++) {
      for (let m = 0; m < 12; m++) {
        const shock = sd > 0 ? normal(rand) * sd : 0
        balance = (balance + monthly) * Math.exp(mu + shock)
      }
      byYear[y][k] = balance
    }
  }

  const bands = byYear.map((vals, year) => {
    const s = [...vals].sort((a, b) => a - b)
    return { year, p10: percentile(s, 0.1), p50: percentile(s, 0.5), p90: percentile(s, 0.9), contributed: initial + monthly * 12 * year }
  })
  const last = bands.at(-1)!
  const finals = byYear[years]
  return {
    bands,
    final: { p10: last.p10, p50: last.p50, p90: last.p90 },
    probBelowContributed: finals.filter((v) => v < last.contributed).length / runs,
  }
}
