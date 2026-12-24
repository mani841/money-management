import type { Slice } from './allocation'

export interface RebalanceRow {
  assetClass: string
  value: number
  currentWeight: number
  targetWeight: number
  drift: number // current − target
  action: 'buy' | 'sell' | 'hold'
  amount: number // dollars to buy (+) or sell (−) to reach target
}

/**
 * Compare current holdings (value per asset class) with a target allocation.
 * Classes drifting more than `threshold` get a buy/sell action; amounts always bring everything to target.
 */
export function rebalance(current: Record<string, number>, target: Slice[], threshold = 0.05): RebalanceRow[] {
  const total = Object.values(current).reduce((s, v) => s + v, 0)
  const classes = new Set([...Object.keys(current), ...target.map((t) => t.instrumentId)])
  return [...classes].map((cls) => {
    const value = current[cls] ?? 0
    const targetWeight = target.find((t) => t.instrumentId === cls)?.weight ?? 0
    const currentWeight = total > 0 ? value / total : 0
    const drift = currentWeight - targetWeight
    const amount = targetWeight * total - value
    const action: RebalanceRow['action'] = Math.abs(drift) <= threshold ? 'hold' : amount > 0 ? 'buy' : 'sell'
    return { assetClass: cls, value, currentWeight, targetWeight, drift, action, amount }
  }).sort((a, b) => b.targetWeight - a.targetWeight || b.value - a.value)
}

/** Asset classes that are tax-inefficient in a taxable account (they throw off ordinary income). */
export const TAX_INEFFICIENT = new Set(['bonds', 'reits', 'tbills'])
