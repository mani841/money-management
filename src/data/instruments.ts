// Default long-run assumptions (editable in the UI). Educational estimates, not predictions.
export type Risk = 'Very low' | 'Low' | 'Medium' | 'High' | 'Very high'

export interface Instrument {
  id: string
  name: string
  tickers: string[]
  expectedReturn: number // annual, nominal
  volatility: number // annual std dev
  yield: number // income yield (dividends / interest)
  risk: Risk
  liquidity: string
  note: string
  color: string
}

export const INSTRUMENTS: Instrument[] = [
  { id: 'hysa', name: 'High-yield savings', tickers: [], expectedReturn: 0.04, volatility: 0, yield: 0.04, risk: 'Very low', liquidity: 'Instant', note: 'Keep 3–6 months of expenses here first.', color: '#94a3b8' },
  { id: 'tbills', name: 'T-Bills / CDs', tickers: ['SGOV'], expectedReturn: 0.042, volatility: 0.005, yield: 0.042, risk: 'Very low', liquidity: '1 mo – 5 yr', note: 'T-bill interest is exempt from state tax.', color: '#64748b' },
  { id: 'ibonds', name: 'I-Bonds', tickers: [], expectedReturn: 0.035, volatility: 0, yield: 0, risk: 'Very low', liquidity: 'Locked 1 yr', note: 'Inflation-linked; $10k/yr purchase limit; tax deferred.', color: '#a3a3a3' },
  { id: 'bonds', name: 'Bond index ETF', tickers: ['BND', 'AGG'], expectedReturn: 0.045, volatility: 0.06, yield: 0.04, risk: 'Low', liquidity: 'Daily', note: 'Adds stability to a stock portfolio.', color: '#0ea5e9' },
  { id: 'sp500', name: 'S&P 500 index ETF', tickers: ['VOO', 'SPY'], expectedReturn: 0.10, volatility: 0.16, yield: 0.013, risk: 'Medium', liquidity: 'Daily', note: 'Core long-term holding; ~10% historical average.', color: '#2563eb' },
  { id: 'total', name: 'Total US market ETF', tickers: ['VTI'], expectedReturn: 0.095, volatility: 0.17, yield: 0.014, risk: 'Medium', liquidity: 'Daily', note: 'Whole US market in one fund.', color: '#4f46e5' },
  { id: 'intl', name: 'International ETF', tickers: ['VXUS'], expectedReturn: 0.07, volatility: 0.18, yield: 0.03, risk: 'Medium', liquidity: 'Daily', note: 'Diversifies beyond the US.', color: '#7c3aed' },
  { id: 'stocks', name: 'Individual stocks', tickers: [], expectedReturn: 0.10, volatility: 0.35, yield: 0.01, risk: 'High', liquidity: 'Daily', note: 'Keep to 5–10% of the portfolio.', color: '#db2777' },
  { id: 'gold', name: 'Gold ETF', tickers: ['GLD', 'IAU'], expectedReturn: 0.06, volatility: 0.15, yield: 0, risk: 'Medium', liquidity: 'Daily', note: 'Hedge against inflation and crises.', color: '#ca8a04' },
  { id: 'reits', name: 'REIT ETF', tickers: ['VNQ'], expectedReturn: 0.08, volatility: 0.21, yield: 0.04, risk: 'High', liquidity: 'Daily', note: 'Real-estate exposure with dividend income.', color: '#ea580c' },
  { id: 'dividend', name: 'Dividend ETF', tickers: ['SCHD', 'VYM'], expectedReturn: 0.09, volatility: 0.15, yield: 0.035, risk: 'Medium', liquidity: 'Daily', note: 'Pays regular cash income — useful for passive income goals.', color: '#16a34a' },
  { id: 'crypto', name: 'Crypto (BTC/ETH)', tickers: [], expectedReturn: 0.12, volatility: 0.70, yield: 0, risk: 'Very high', liquidity: 'Daily', note: 'Extremely volatile; 0–5% at most.', color: '#f59e0b' },
]

export const instrumentById = (id: string) => INSTRUMENTS.find((i) => i.id === id)!
