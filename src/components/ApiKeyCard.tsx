import { useState } from 'react'
import { isDemoKey, keyFromEnv, saveApiKey } from '../lib/market'
import { Button } from './ui'

/** Banner for market-data pages: explains demo mode and lets the user save a free key. */
export function ApiKeyCard({ onSaved }: { onSaved?: () => void }) {
  const [demo, setDemo] = useState(isDemoKey())
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')

  if (keyFromEnv()) return null

  const save = () => {
    saveApiKey(value)
    setDemo(isDemoKey())
    setOpen(false)
    setValue('')
    onSaved?.()
  }

  return (
    <div className={`rounded-xl border p-4 text-sm ${demo ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-slate-200 bg-white text-slate-600'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span>
          {demo ? (
            <>
              <b>Demo mode:</b> live data works only for <b>IBM</b>. Get a free key from{' '}
              <a className="underline" href="https://www.alphavantage.co/support/#api-key" target="_blank" rel="noreferrer">Alpha Vantage</a> to use any ticker.
            </>
          ) : (
            <>Market data: your Alpha Vantage key is saved in this browser. Free keys allow about 25 requests a day; results are cached.</>
          )}
        </span>
        <Button variant="ghost" onClick={() => setOpen((o) => !o)}>{demo ? 'Add API key' : 'Change key'}</Button>
      </div>
      {open && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input type="password" autoComplete="off" placeholder="Paste your API key" className="w-72 rounded-lg border border-slate-300 bg-white px-3 py-1.5" value={value} onChange={(e) => setValue(e.target.value)} />
          <Button onClick={save}>{value.trim() ? 'Save' : 'Remove key'}</Button>
          <span className="text-xs text-slate-500">Stored only in this browser's local storage.</span>
        </div>
      )}
    </div>
  )
}
