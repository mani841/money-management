import { Suspense, useEffect, useState } from 'react'
import { HashRouter, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Disclaimer } from './components/ui'
import { NAV } from './nav'
import Home from './pages/Home'

function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { pathname } = useLocation()
  const activeGroup = NAV.find((g) => g.pages.some((p) => pathname.startsWith(p.path)))?.label
  // Groups start collapsed except the active one; the user can expand any of them.
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const isOpen = (label: string) => expanded[label] ?? label === activeGroup

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden print:hidden" onClick={onClose} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 print:hidden ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <NavLink to="/" className="text-lg font-bold text-blue-700" onClick={onClose}>
            $10k → More
          </NavLink>
          <button className="text-slate-400 lg:hidden" onClick={onClose} aria-label="Close menu">✕</button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-3 text-sm">
          <NavLink
            to="/"
            end
            onClick={onClose}
            className={({ isActive }) => `mb-1 block rounded-md px-3 py-2 font-medium ${isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-100'}`}
          >
            Home
          </NavLink>
          {NAV.map((g) => (
            <div key={g.label} className="mb-1">
              <button
                onClick={() => setExpanded((e) => ({ ...e, [g.label]: !isOpen(g.label) }))}
                className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left font-semibold ${g.label === activeGroup ? 'text-blue-700' : 'text-slate-800 hover:bg-slate-100'}`}
                aria-expanded={isOpen(g.label)}
              >
                {g.label}
                <span className={`text-xs text-slate-400 transition-transform ${isOpen(g.label) ? 'rotate-90' : ''}`}>▶</span>
              </button>
              {isOpen(g.label) && (
                <div className="ml-3 border-l border-slate-200 pl-2">
                  {g.pages.map((p) => (
                    <NavLink
                      key={p.path}
                      to={p.path}
                      onClick={onClose}
                      className={({ isActive }) => `block rounded-md px-3 py-1.5 ${isActive ? 'bg-blue-600 font-medium text-white' : 'text-slate-600 hover:bg-slate-100'}`}
                    >
                      {p.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
        <div className="border-t border-slate-200 p-3">
          <button onClick={() => window.print()} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
            ⤓ Save this page as PDF
          </button>
        </div>
      </aside>
    </>
  )
}

function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <div className="lg:flex">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden print:hidden">
          <button onClick={() => setMenuOpen(true)} className="rounded-md border border-slate-300 px-2.5 py-1 text-slate-700" aria-label="Open menu">☰</button>
          <span className="font-bold text-blue-700">$10k → More</span>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 lg:px-8">
          <Suspense fallback={<div className="py-20 text-center text-slate-400">Loading…</div>}>
            <Routes>
              <Route path="/" element={<Home />} />
              {NAV.flatMap((g) => g.pages).map((p) => (
                <Route key={p.path} path={p.path} element={<p.Component />} />
              ))}
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </Suspense>
          <Disclaimer />
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <Layout />
    </HashRouter>
  )
}
