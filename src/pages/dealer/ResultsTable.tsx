import { useNavigate, Link } from 'react-router'
import { dealerRows } from '../../data'
import { Confidence, Tag } from '../../ui/parts'

// Used by the results page (3 cars) and the watchlist (rows = only the first car).
export function ResultsTable({ rows }: { rows: typeof dealerRows }) {
  const navigate = useNavigate()
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Car</th>
            <th>Country</th>
            <th className="num">Asking</th>
            <th>Fair range</th>
            <th>Verdict</th>
            <th className="num">Total (kr)</th>
            <th>Resale (kr)</th>
            <th className="num sorted">Margin (kr) ↓</th>
            <th>Confidence</th>
            <th><span className="sr-only" style={{ position: 'absolute', left: -9999 }}>Open</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className={`row-click${r.best ? ' row-best' : ''}`} onClick={() => navigate('/dealer/detail')}>
              <td>
                <span className="car-name">{r.name}</span>
                <span className="car-detail">{r.detail}</span>
                {r.tags && (
                  <span className="tags">
                    {r.tags.map((t) => <Tag key={t} kind="orange">{t}</Tag>)}
                  </span>
                )}
              </td>
              <td>{r.country}</td>
              <td className="num">{r.asking}</td>
              <td>{r.fairRange}</td>
              <td><Tag kind={r.verdictKind === 'below' ? 'green' : 'red'}>{r.verdict}</Tag></td>
              <td className="num">{r.total}</td>
              <td onClick={(e) => e.stopPropagation()}>
                <input
                  className={`resale-input${r.resaleError ? ' resale-error' : ''}`}
                  defaultValue={r.resale}
                  aria-label={`Resale price for ${r.name}`}
                  aria-invalid={r.resaleError ? true : undefined}
                />
                {r.resaleError && <span className="cell-error">{r.resaleError}</span>}
              </td>
              <td className={`num ${r.marginKind === 'good' ? 'good' : 'bad'}`} style={{ fontWeight: 700 }}>{r.margin}</td>
              <td><Confidence level={r.level} /></td>
              <td>
                <Link to="/dealer/detail" className="open-row" aria-label={`Open ${r.name}`} onClick={(e) => e.stopPropagation()}>›</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
