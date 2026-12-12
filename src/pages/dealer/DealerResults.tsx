import { Link } from 'react-router'
import { dealerRows } from '../../data'
import { Badge, Confidence } from '../../ui/Badge'

export function DealerResults() {
  return (
    <div className="page container">
      <div className="title-row">
        <div>
          <h1>3 ads checked</h1>
          <p className="muted-lg">2 below market · best margin: Volkswagen Golf, +19 200 SEK after own costs</p>
        </div>
        <div className="actions actions-top">
          <button type="button" className="btn btn-outline">
            Add to watchlist
          </button>
          <button type="button" className="btn btn-outline">
            Export to Excel
          </button>
          <Link to="/dealer/countries" className="btn btn-primary">
            Compare countries
          </Link>
        </div>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Car</th>
              <th>Country</th>
              <th className="num">Asking</th>
              <th>Fair range</th>
              <th>Verdict</th>
              <th className="num">Total (SEK)</th>
              <th className="num">Resale (SEK)</th>
              <th className="num">Margin (SEK)</th>
              <th>Confidence</th>
            </tr>
          </thead>
          <tbody>
            {dealerRows.map((r) => (
              <tr key={r.name} className={r.best ? 'row-best' : ''}>
                <td>
                  <strong>{r.name}</strong>
                  <span className="muted block">{r.detail}</span>
                </td>
                <td>
                  <strong>{r.country}</strong>
                </td>
                <td className="num">
                  <strong>{r.asking}</strong>
                </td>
                <td>
                  <strong>{r.fairRange}</strong>
                </td>
                <td>
                  <Badge kind={r.verdictKind === 'below' ? 'green' : 'red'}>{r.verdict}</Badge>
                </td>
                <td className="num">
                  <strong>{r.total}</strong>
                </td>
                <td className="num">
                  <input className="input input-small" defaultValue={r.resale} aria-label={`Resale price for ${r.name}`} />
                </td>
                <td className="num">
                  <strong className={r.marginKind === 'good' ? 'good' : 'bad'}>{r.margin}</strong>
                </td>
                <td>
                  <Confidence level={r.confidence} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="footnote">
        Margin = resale price in Sweden − total cost in Sweden − own costs (8 000 SEK). Click a row to see details and why
        the price is what it is. CHF converted at 1.05.
      </p>
    </div>
  )
}
