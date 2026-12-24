// Tax-lot analysis: tax-loss harvesting candidates and lots about to turn long-term.
import type { FilingStatus, Lot } from '../store/usePlanStore'
import { capitalGainsTax, isLongTerm } from './tax'

export const DAY_MS = 86_400_000

export function daysHeld(buyDate: string, today: Date): number {
  return Math.floor((today.getTime() - new Date(`${buyDate}T00:00:00`).getTime()) / DAY_MS)
}

export interface LotStatus {
  lot: Lot
  price: number
  value: number
  gain: number // negative = loss
  days: number
  longTerm: boolean
}

export function lotStatus(lot: Lot, price: number, today: Date): LotStatus {
  const value = lot.shares * price
  const days = daysHeld(lot.buyDate, today)
  return { lot, price, value, gain: value - lot.shares * lot.costPerShare, days, longTerm: isLongTerm(days) }
}

export interface HarvestCandidate extends LotStatus {
  estTaxSaved: number
  washSaleRisk: string | null
}

/**
 * Losing lots in taxable accounts. The tax value of a loss is estimated at the marginal rate for
 * short-term losses and 15% for long-term ones (a simplification). Wash-sale risk is flagged when
 * the same ticker was bought within 30 days in any account.
 */
export function harvestCandidates(lots: Lot[], prices: Record<string, number>, today: Date, marginal: number): HarvestCandidate[] {
  return lots
    .filter((l) => l.account === 'taxable' && prices[l.ticker] !== undefined)
    .map((l) => lotStatus(l, prices[l.ticker], today))
    .filter((s) => s.gain < 0)
    .map((s) => {
      const recent = lots.find((o) => o.id !== s.lot.id && o.ticker === s.lot.ticker && Math.abs(daysHeld(o.buyDate, today)) <= 30)
      return {
        ...s,
        estTaxSaved: -s.gain * (s.longTerm ? 0.15 : marginal),
        washSaleRisk: recent ? `${recent.ticker} was also bought on ${recent.buyDate}${recent.account !== 'taxable' ? ` in your ${recent.account} account` : ''} — within 30 days.` : null,
      }
    })
    .sort((a, b) => a.gain - b.gain)
}

export interface LongTermSoon extends LotStatus {
  daysToLongTerm: number
  taxIfSoldNow: number
  taxIfWait: number
}

/** Taxable lots with a gain that become long-term within `withinDays`. */
export function longTermSoon(
  lots: Lot[],
  prices: Record<string, number>,
  today: Date,
  otherTaxableIncome: number,
  status: FilingStatus,
  withinDays = 90,
): LongTermSoon[] {
  return lots
    .filter((l) => l.account === 'taxable' && prices[l.ticker] !== undefined)
    .map((l) => lotStatus(l, prices[l.ticker], today))
    .filter((s) => s.gain > 0 && !s.longTerm && 366 - s.days <= withinDays)
    .map((s) => ({
      ...s,
      daysToLongTerm: 366 - s.days,
      taxIfSoldNow: capitalGainsTax(s.gain, s.days, otherTaxableIncome, status),
      taxIfWait: capitalGainsTax(s.gain, 366, otherTaxableIncome, status),
    }))
    .sort((a, b) => a.daysToLongTerm - b.daysToLongTerm)
}
