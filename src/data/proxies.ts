// Tickers with long price histories used to backtest each asset class.
// Some funds in the Simulator are newer (e.g. VXUS from 2011), so older proxies are used here
// so the 2008 crash can be tested. `null` = no price series (treated as cash or skipped).
export const BACKTEST_PROXY: Record<string, { ticker: string | null; note?: string }> = {
  hysa: { ticker: null, note: 'cash at a fixed rate' },
  tbills: { ticker: 'SHY', note: 'short-term Treasury ETF as a stand-in' },
  ibonds: { ticker: null, note: 'cash at a fixed rate' },
  bonds: { ticker: 'AGG' },
  sp500: { ticker: 'SPY' },
  total: { ticker: 'VTI' },
  intl: { ticker: 'EFA', note: 'older international ETF as a stand-in for VXUS' },
  stocks: { ticker: 'SPY', note: 'S&P 500 as a stand-in for individual stocks' },
  gold: { ticker: 'GLD' },
  reits: { ticker: 'VNQ' },
  dividend: { ticker: 'VYM' },
  crypto: { ticker: null, note: 'no long history; excluded from the backtest' },
}

/** Guess the asset class of a ticker the user owns. */
export const TICKER_CLASS: Record<string, string> = {
  VOO: 'sp500', SPY: 'sp500', IVV: 'sp500', FXAIX: 'sp500', SPLG: 'sp500',
  VTI: 'total', ITOT: 'total', SCHB: 'total', FSKAX: 'total', VTSAX: 'total',
  VXUS: 'intl', IXUS: 'intl', VEA: 'intl', EFA: 'intl', VEU: 'intl',
  BND: 'bonds', AGG: 'bonds', SCHZ: 'bonds', BNDX: 'bonds',
  SGOV: 'tbills', BIL: 'tbills', SHY: 'tbills',
  GLD: 'gold', IAU: 'gold', GLDM: 'gold',
  VNQ: 'reits', SCHH: 'reits',
  SCHD: 'dividend', VYM: 'dividend', DGRO: 'dividend',
  IBIT: 'crypto', FBTC: 'crypto', ETHA: 'crypto',
}

export const classForTicker = (t: string) => TICKER_CLASS[t.toUpperCase()] ?? 'stocks'
