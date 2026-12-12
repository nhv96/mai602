import { Link } from 'react-router'
import { costLines } from '../../data'
import { Stepper } from '../../ui/Stepper'

export function BuyerCost() {
  return (
    <div className="page container">
      <Stepper current={4} />
      <h1>What it costs to bring this car to Sweden</h1>
      <p className="lead-left">Volkswagen Golf · 2020 · from Germany. Tap Edit to use your own numbers, e.g. a real transport quote.</p>

      <div className="grid-2">
        <section className="card cost-card">
          <ul className="cost-list">
            {costLines.map((line) => (
              <li key={line.label}>
                <div>
                  <strong>{line.label}</strong>
                  <p className="muted">{line.note}</p>
                </div>
                <div className="cost-amount">
                  <button type="button" className="btn btn-link btn-tiny">
                    Edit
                  </button>
                  <strong>{line.amount}</strong>
                </div>
              </li>
            ))}
          </ul>
          <div className="total">
            <strong>Total in Sweden (estimate)</strong>
            <strong className="total-amount">187 800 SEK</strong>
          </div>
        </section>

        <aside className="stack">
          <section className="card card-small">
            <h3>Is it cheaper than buying in Sweden?</h3>
            <p className="muted">Enter the price of a similar car you have seen in Sweden, e.g. on Blocket.</p>
            <label className="label" htmlFor="price-se">
              Price in Sweden
            </label>
            <div className="input-wrap">
              <input id="price-se" className="input" defaultValue="205 000" />
              <span className="unit">SEK</span>
            </div>
            <div className="notice notice-green savings">
              <strong className="savings-title">You save about 17 200 SEK</strong>
              <p>205 000 SEK in Sweden − 187 800 SEK total import cost</p>
            </div>
          </section>
          <section className="card card-small">
            <Link to="/buyer/countries" className="btn btn-primary btn-block">
              Is it cheaper in another country? →
            </Link>
            <button type="button" className="btn btn-outline btn-block">
              Show import checklist
            </button>
          </section>
        </aside>
      </div>

      <p className="footnote">All costs are estimates. Check the rules with Transportstyrelsen and Skatteverket before you buy.</p>
    </div>
  )
}
