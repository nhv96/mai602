import { Link } from 'react-router'
import { factors, similarAds } from '../../data'
import { Badge } from '../../ui/Badge'
import { Stepper } from '../../ui/Stepper'

export function BuyerResult() {
  return (
    <div className="page container">
      <Stepper current={3} />
      <div className="summary-row">
        <p className="muted">Volkswagen Golf · 05/2020 · 62 400 km · 150 hp · petrol · automatic · Germany</p>
        <button type="button" className="btn btn-link">
          Edit details
        </button>
      </div>

      <div className="grid-2">
        <div className="stack">
          <section className="card">
            <div className="badges">
              <Badge kind="green">Below market</Badge>
              <Badge kind="blue">High confidence</Badge>
            </div>
            <h1 className="result-title">This price is about 20% below what similar cars cost</h1>
            <p className="muted-lg">Asking price €15,900 · fair in Germany €17,580 – €22,440 (most likely about €20,100)</p>

            {/* Positions are percentages of the bar width. */}
            <div className="range">
              <div className="range-track">
                <div className="range-fair" style={{ left: '32%', width: '53%' }} />
                <div className="range-estimate" style={{ left: '60%' }}>
                  <span>Estimate €20,100</span>
                </div>
                <div className="range-asking" style={{ left: '14%' }}>
                  <span>Asking €15,900</span>
                </div>
              </div>
              <div className="range-labels">
                <span style={{ left: '32%' }}>Low €17,580</span>
                <span style={{ left: '85%' }}>High €22,440</span>
              </div>
            </div>
            <p className="footnote">
              We are fairly sure: based on 34 445 similar ads. 8 out of 10 similar cars are priced inside the blue range.
            </p>
          </section>

          <section className="notice notice-yellow">
            <strong>Much cheaper than normal – check before you pay</strong>
            <p>
              Very low prices can be a sign of hidden damage or a scam. Ask for the service book and the vehicle history,
              and never pay in advance to an unknown seller.
            </p>
          </section>

          <section className="card">
            <h3>Why this price?</h3>
            <p className="muted">How each detail moves the estimate, compared with an average car in our data:</p>
            <ul className="factors">
              {factors.map((f) => (
                <li key={f.label}>
                  <span>{f.label}</span>
                  <span className="factor-bar-wrap">
                    <span
                      className={f.percent < 0 ? 'factor-bar factor-bad' : 'factor-bar factor-good'}
                      style={{ width: `${(Math.abs(f.percent) / 12) * 100}%` }}
                    />
                  </span>
                  <strong className={f.percent < 0 ? 'bad' : 'good'}>
                    {f.percent < 0 ? '−' : '+'}
                    {Math.abs(f.percent)}%
                  </strong>
                </li>
              ))}
            </ul>
            <div className="feedback">
              <span className="muted">Was this explanation helpful?</span>
              <button type="button" className="btn btn-outline btn-small">
                Yes
              </button>
              <button type="button" className="btn btn-outline btn-small">
                No
              </button>
            </div>
          </section>
        </div>

        <aside className="stack">
          <section className="card card-small">
            <h3>Next</h3>
            <Link to="/buyer/cost" className="btn btn-primary btn-block">
              See total cost in Sweden →
            </Link>
            <Link to="/buyer/countries" className="btn btn-outline btn-block">
              Compare countries
            </Link>
          </section>
          <section className="card card-small">
            <h3>Similar ads in Germany</h3>
            <ul className="similar">
              {similarAds.map((ad) => (
                <li key={ad.title}>
                  <div>
                    <strong>{ad.title}</strong>
                    <span className="muted">{ad.detail}</span>
                  </div>
                  <strong>{ad.price}</strong>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  )
}
