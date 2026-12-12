import { Link } from 'react-router'
import { countries } from '../../data'
import { Confidence } from '../../ui/Badge'

export function BuyerCountries() {
  return (
    <div className="page container">
      <h1>Where is this car cheapest?</h1>
      <p className="lead-left">
        Volkswagen Golf · 2020 · 62 400 km · petrol · automatic. Total cost in Sweden = fair price in that country +
        transport + Swedish fees.
      </p>

      <div className="notice notice-green">
        <strong>Cheapest: Germany – about 17 600 SEK less than France</strong>
        <p>Based on the fair price for this kind of car in each country, not on one specific ad.</p>
      </div>

      <section className="card rank-card">
        <ol className="rank">
          {countries.map((c, i) => (
            <li key={c.code} className={i === 0 ? 'rank-first' : ''}>
              <span className="rank-n">{i + 1}</span>
              <div className="rank-name">
                <strong>{c.name}</strong>
                <span className="muted">Fair price {c.fair}</span>
              </div>
              <div className="rank-bar-wrap">
                <span className="rank-bar" style={{ width: `${c.bar}%` }} />
              </div>
              <Confidence level={c.confidence} />
              <div className="rank-total">
                <strong>{c.total}</strong>
                <span className={i === 0 ? 'good' : 'muted'}>{c.difference}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="actions">
        <Link to="/buyer/paste" className="btn btn-primary">
          Check an ad from Germany →
        </Link>
        <button type="button" className="btn btn-link">
          Change the car
        </button>
      </div>
    </div>
  )
}
