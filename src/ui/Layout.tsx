import { Link, Outlet, useLocation } from 'react-router'

// The nav links are dead for now (no page behind them yet).
const NAV = ['Check an ad', 'Compare countries', 'Cost to Sweden']

export function Layout() {
  const { pathname } = useLocation()
  const mode = pathname.startsWith('/dealer') ? 'Car dealer' : 'Private buyer'

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="logo">
            <span className="logo-mark">IC</span>
            ImportCheck
          </Link>
          <nav className="nav">
            {NAV.map((name) => (
              <button key={name} type="button" className="nav-link">
                {name}
              </button>
            ))}
          </nav>
          <div className="mode">
            Mode: <strong>{mode}</strong>
            <Link to="/">Switch</Link>
          </div>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  )
}
