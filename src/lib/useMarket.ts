import { useEffect, useState } from 'react'
import { fetchMonthly, fetchQuote, MarketError, type PricePoint, type Quote } from './market'

interface Result<T> {
  data: Record<string, T>
  errors: Record<string, string>
  loading: boolean
}

interface Loaded<T> {
  key: string
  data: Record<string, T>
  errors: Record<string, string>
  done: boolean
}

const message = (e: unknown) => (e instanceof MarketError ? e.message : 'Could not reach the data provider.')

/** Load several symbols one after another (gentle on free-tier limits; cached results return instantly). */
function useSymbols<T>(symbols: string[], load: (s: string) => Promise<T>, reloadToken = 0): Result<T> {
  const list = [...new Set(symbols.map((s) => s.toUpperCase()).filter(Boolean))].sort()
  const requestKey = `${list.join(',')}|${reloadToken}`
  const [loaded, setLoaded] = useState<Loaded<T>>({ key: '', data: {}, errors: {}, done: true })

  useEffect(() => {
    let cancelled = false
    const symbolsToLoad = requestKey.split('|')[0].split(',').filter(Boolean)
    ;(async () => {
      const data: Record<string, T> = {}
      const errors: Record<string, string> = {}
      for (const s of symbolsToLoad) {
        try {
          data[s] = await load(s)
        } catch (e) {
          errors[s] = message(e)
        }
        if (cancelled) return
        setLoaded({ key: requestKey, data: { ...data }, errors: { ...errors }, done: false })
      }
      if (!cancelled) setLoaded({ key: requestKey, data, errors, done: true })
    })()
    return () => {
      cancelled = true
    }
    // `load` is a stable module-level function
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey])

  // Ignore results that belong to an older request.
  if (loaded.key !== requestKey) return { data: {}, errors: {}, loading: list.length > 0 }
  return { data: loaded.data, errors: loaded.errors, loading: !loaded.done }
}

export const useMonthly = (symbols: string[], reloadToken = 0) => useSymbols<PricePoint[]>(symbols, fetchMonthly, reloadToken)
export const useQuotes = (symbols: string[], reloadToken = 0) => useSymbols<Quote>(symbols, fetchQuote, reloadToken)
