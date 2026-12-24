import { useState } from 'react'
import { usePlanStore } from '../store/usePlanStore'
import { clearQuoteCache } from './market'
import { useQuotes } from './useMarket'

/**
 * Live prices for every ticker the user holds. When a quote is unavailable the lot's own
 * cost per share is used so totals still work; those tickers are listed in `missing`.
 */
export function usePortfolioPrices() {
  const { lots } = usePlanStore()
  const [token, setToken] = useState(0)
  const tickers = [...new Set(lots.map((l) => l.ticker.toUpperCase()))]
  const { data, errors, loading } = useQuotes(tickers, token)

  const prices: Record<string, number> = {}
  const missing: string[] = []
  for (const t of tickers) {
    if (data[t]) prices[t] = data[t].price
    else {
      missing.push(t)
      const lot = lots.find((l) => l.ticker.toUpperCase() === t)
      if (lot) prices[t] = lot.costPerShare
    }
  }

  const refresh = () => {
    clearQuoteCache()
    setToken((x) => x + 1)
  }

  return { prices, quotes: data, errors, loading, missing, refresh, reload: () => setToken((x) => x + 1) }
}
