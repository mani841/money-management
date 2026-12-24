// US federal figures for tax year 2026 (returns filed in 2027).
// Source: IRS news release IR-2025-103 (Oct 9, 2025) and Rev. Proc. 2025-32:
//   https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill
// Retirement/HSA limits: https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500
// To support a new year, copy this file (e.g. 2027.ts) and update every number from IRS.gov.
import type { FilingStatus } from '../../store/usePlanStore'

export interface Bracket {
  upTo: number // taxable income ceiling for this rate (Infinity for the top bracket)
  rate: number
}

export interface TaxYear {
  year: number
  standardDeduction: Record<FilingStatus, number>
  brackets: Record<FilingStatus, Bracket[]>
  /** Long-term capital gains: rate applies to taxable income up to `upTo`. */
  capitalGains: Record<FilingStatus, Bracket[]>
  limits: {
    k401: number
    k401CatchUp50: number
    ira: number
    iraCatchUp50: number
    hsaSelf: number
    hsaFamily: number
    hsaCatchUp55: number
  }
  sources: string[]
}

export const TAX_2026: TaxYear = {
  year: 2026,
  standardDeduction: { single: 16_100, mfj: 32_200 },
  brackets: {
    single: [
      { upTo: 12_400, rate: 0.1 },
      { upTo: 50_400, rate: 0.12 },
      { upTo: 105_700, rate: 0.22 },
      { upTo: 201_775, rate: 0.24 },
      { upTo: 256_225, rate: 0.32 },
      { upTo: 640_600, rate: 0.35 },
      { upTo: Infinity, rate: 0.37 },
    ],
    mfj: [
      { upTo: 24_800, rate: 0.1 },
      { upTo: 100_800, rate: 0.12 },
      { upTo: 211_400, rate: 0.22 },
      { upTo: 403_550, rate: 0.24 },
      { upTo: 512_450, rate: 0.32 },
      { upTo: 768_700, rate: 0.35 },
      { upTo: Infinity, rate: 0.37 },
    ],
  },
  capitalGains: {
    single: [
      { upTo: 49_450, rate: 0 },
      // TODO verify: single 15%→20% threshold not confirmed from an IRS page at build time.
      { upTo: 545_500, rate: 0.15 },
      { upTo: Infinity, rate: 0.2 },
    ],
    mfj: [
      { upTo: 98_900, rate: 0 },
      { upTo: 613_700, rate: 0.15 },
      { upTo: Infinity, rate: 0.2 },
    ],
  },
  limits: {
    k401: 24_500,
    k401CatchUp50: 8_000,
    ira: 7_500,
    iraCatchUp50: 1_100,
    hsaSelf: 4_400,
    hsaFamily: 8_750,
    hsaCatchUp55: 1_000,
  },
  sources: [
    'https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill',
    'https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500',
  ],
}

export const CURRENT_TAX_YEAR = TAX_2026
