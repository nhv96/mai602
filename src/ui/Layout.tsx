import { isTransparent } from '../variant'
import { useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { ToastProvider } from './Toast'

type Mode = 'buyer' | 'dealer'
type Item = 'check' | 'compare' | 'cost' | 'how' | null

const MODES = {
  buyer: {
    label: 'Private buyer · Standard',
    switchLabel: 'Switch to dealer view',
    switchTo: '/dealer/check',
    links: { check: '/buyer/paste', compare: '/buyer/countries', cost: '/buyer/cost' },
    // Pages from which "Compare countries" and "Cost to Sweden" are dimmed: no car has been checked yet.
    notReady: ['/', '/buyer/paste', '/buyer/reading', '/buyer/details'],
  },
  dealer: {
    label: 'Car dealer · Premium',
    switchLabel: 'Switch to private view',
    switchTo: '/buyer/paste',
    links: { check: '/dealer/check', compare: '/dealer/countries', cost: '/dealer/detail' },
    notReady: ['/', '/dealer/check'],
  },
}

// Which menu item is underlined on which page.
const ACTIVE: Record<string, Item> = {
  '/buyer/paste': 'check',
  '/buyer/reading': 'check',
  '/buyer/details': 'check',
  '/buyer/result': 'check',
  '/buyer/no-estimate': 'check',
  '/buyer/cost': 'cost',
  '/buyer/checklist': 'cost',
  '/buyer/countries': 'compare',
  '/dealer/check': 'check',
  '/dealer/results': 'check',
  '/dealer/watchlist': 'check',
  '/dealer/detail': 'cost',
  '/dealer/edit': 'cost',
  '/dealer/countries': 'compare',
  '/how-it-works': 'how',
}

const STORAGE_KEY = 'autocompair-mode'

function readMode(): Mode {
  return localStorage.getItem(STORAGE_KEY) === 'dealer' ? 'dealer' : 'buyer'
}

export function Layout() {
  const transparent = isTransparent()
  const { pathname } = useLocation()
  const fromPath: Mode | null = pathname.startsWith('/dealer') ? 'dealer' : pathname.startsWith('/buyer') ? 'buyer' : null
  // Pages outside a journey (landing, How it works) remember the last mode.
  const mode = fromPath ?? readMode()
  useEffect(() => {
    if (fromPath) localStorage.setItem(STORAGE_KEY, fromPath)
  }, [fromPath])

  const m = MODES[mode]
  const active = ACTIVE[pathname] ?? null
  const ready = pathname === '/how-it-works' || !m.notReady.includes(pathname)

  const items: { key: Item; name: string; to: string; needsCar: boolean }[] = [
    { key: 'check', name: 'Check an ad', to: m.links.check, needsCar: false },
    { key: 'compare', name: 'Compare countries', to: m.links.compare, needsCar: true },
    { key: 'cost', name: 'Cost to Sweden', to: m.links.cost, needsCar: true },
  ]

  return (
    <ToastProvider>
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="logo">
            <img src="/logo.png" alt="" width={40} height={40} />
            autocompAIr
          </Link>
          <nav className="nav" aria-label="Main">
            {items.map((it) =>
              it.needsCar && !ready ? (
                <span key={it.name} className="nav-link dim" aria-disabled="true">
                  {it.name}
                </span>
              ) : (
                <Link key={it.name} to={it.to} className={`nav-link${active === it.key ? ' active' : ''}`}>
                  {it.name}
                </Link>
              ),
            )}
            {transparent && (
              <Link to="/how-it-works" className={`nav-link${active === 'how' ? ' active' : ''}`}>
                How it works
              </Link>
            )}
          </nav>
          <div className="mode">
            {m.label}
            <Link to={m.switchTo}>{m.switchLabel}</Link>
          </div>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </ToastProvider>
  )
}
