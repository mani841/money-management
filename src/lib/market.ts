// Alpha Vantage client with localStorage caching.
// Free keys are limited (about 25 requests/day), so every response is cached.
// The key is read from VITE_ALPHAVANTAGE_KEY, else from a key the user saved in the app, else "demo" (IBM only).
// Note: in a browser-only app the key is visible to anyone using the page — fine for personal use;
// put a small server-side proxy in front before publishing the app.

export interface PricePoint {
  month: string // YYYY-MM
  date: string // YYYY-MM-DD (last trading day of the month)
  price: number // adjusted close (dividends and splits included)
}

export interface Quote {
  symbol: string
  price: number
  change: number
  changePercent: number
  day: string
}

export class MarketError extends Error {}

const BASE = 'https://www.alphavantage.co/query'
const KEY_STORAGE = 'av:key'
const DAY = 86_400_000

export function getApiKey(): string {
  return (import.meta.env?.VITE_ALPHAVANTAGE_KEY as string | undefined) || localStorage.getItem(KEY_STORAGE) || 'demo'
}

export const isDemoKey = () => getApiKey() === 'demo'
export const keyFromEnv = () => Boolean(import.meta.env?.VITE_ALPHAVANTAGE_KEY)

export function saveApiKey(key: string) {
  if (key.trim()) localStorage.setItem(KEY_STORAGE, key.trim())
  else localStorage.removeItem(KEY_STORAGE)
}

/** Parse a TIME_SERIES_MONTHLY_ADJUSTED response into ascending monthly points. */
export function parseMonthly(json: unknown): PricePoint[] {
  const obj = json as Record<string, unknown>
  apiErrorCheck(obj)
  const ts = obj['Monthly Adjusted Time Series'] as Record<string, Record<string, string>> | undefined
  if (!ts) throw new MarketError('Unexpected response from the data provider.')
  return Object.entries(ts)
    .map(([date, v]) => ({ date, month: date.slice(0, 7), price: parseFloat(v['5. adjusted close']) }))
    .filter((p) => Number.isFinite(p.price) && p.price > 0)
    .sort((a, b) => a.date.localeCompare(b.date))
}

/** Parse a GLOBAL_QUOTE response. */
export function parseQuote(json: unknown): Quote {
  const obj = json as Record<string, unknown>
  apiErrorCheck(obj)
  const q = obj['Global Quote'] as Record<string, string> | undefined
  if (!q || !q['05. price']) throw new MarketError('Symbol not found.')
  return {
    symbol: q['01. symbol'],
    price: parseFloat(q['05. price']),
    change: parseFloat(q['09. change']),
    changePercent: parseFloat(q['10. change percent']) / 100,
    day: q['07. latest trading day'],
  }
}

function apiErrorCheck(obj: Record<string, unknown>) {
  if (typeof obj['Error Message'] === 'string') throw new MarketError('Symbol not found.')
  const info = (obj['Note'] ?? obj['Information']) as string | undefined
  if (typeof info === 'string') {
    if (/demo/i.test(info)) throw new MarketError('The demo key only works for IBM. Add your free API key to look up other symbols.')
    throw new MarketError('Data provider limit reached (free keys allow about 25 requests a day). Cached data still works — try again later.')
  }
}

async function cached<T>(cacheKey: string, ttl: number, load: () => Promise<T>): Promise<T> {
  const raw = localStorage.getItem(cacheKey)
  if (raw) {
    const { t, v } = JSON.parse(raw) as { t: number; v: T }
    if (Date.now() - t < ttl) return v
  }
  const v = await load()
  try {
    localStorage.setItem(cacheKey, JSON.stringify({ t: Date.now(), v }))
  } catch {
    // storage full: skip caching
  }
  return v
}

async function call(params: Record<string, string>): Promise<unknown> {
  const url = `${BASE}?${new URLSearchParams({ ...params, apikey: getApiKey() })}`
  const res = await fetch(url)
  if (!res.ok) throw new MarketError(`Data provider error (${res.status}).`)
  return res.json()
}

export function fetchMonthly(symbol: string): Promise<PricePoint[]> {
  const s = symbol.trim().toUpperCase()
  return cached(`av:monthly:${s}`, DAY, async () => parseMonthly(await call({ function: 'TIME_SERIES_MONTHLY_ADJUSTED', symbol: s })))
}

export function fetchQuote(symbol: string): Promise<Quote> {
  const s = symbol.trim().toUpperCase()
  return cached(`av:quote:${s}`, 6 * 60 * 60 * 1000, async () => parseQuote(await call({ function: 'GLOBAL_QUOTE', symbol: s })))
}

/** Drop cached quotes so the next fetch hits the API. */
export function clearQuoteCache() {
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const k = localStorage.key(i)
    if (k?.startsWith('av:quote:')) localStorage.removeItem(k)
  }
}
