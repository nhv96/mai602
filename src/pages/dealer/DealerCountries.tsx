import { Link } from 'react-router'
import { countries } from '../../data'
import { Badge } from '../../ui/Badge'

export function DealerCountries() {
  return (
    <div className="page container">
      <div className="title-row">
        <div>
          <h1>Compare countries · VW Golf 1.5 eTSI · 2020 · ~62 000 km</h1>
          <p className="muted-lg">Sorted by total cost in Sweden. Click a column to sort.</p>
        </div>
        <div className="actions actions-top">
          <Link to="/dealer/results" className="btn btn-link">
            ← Back to results
          </Link>
          <button type="button" className="btn btn-outline">
            Export to Excel
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Country</th>
              <th className="num">Ads in data</th>
              <th className="num">Fair price (mid)</th>
              <th>80% range</th>
              <th className="num">Total in Sweden ↑</th>
              <th className="num">vs. cheapest</th>
              <th>Confidence</th>
            </tr>
          </thead>
          <tbody>
            {countries.map((c, i) => (
              <tr key={c.code} className={i === 0 ? 'row-best' : ''}>
                <td>
                  <strong>{c.name}</strong>
                  <span className="muted block">{c.code}</span>
                </td>
                <td className="num">
                  <strong>{c.ads}</strong>
                </td>
                <td className="num">
                  <strong>{c.fair}</strong>
                </td>
                <td>
                  <strong>{c.range}</strong>
                </td>
                <td className="num">
                  <strong>{c.total}</strong>
                </td>
                <td className="num">{i === 0 ? <strong className="good">cheapest</strong> : <strong>{c.difference}</strong>}</td>
                <td>
                  <Badge kind={c.confidence === 'High' ? 'blue' : 'yellow'}>{c.confidence}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="footnote">
        Medium confidence = fewer similar ads or a wider range in that country. Transport and fees use your settings.
      </p>
    </div>
  )
}
