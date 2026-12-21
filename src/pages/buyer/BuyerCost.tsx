import { Link } from 'react-router'
import { buyerCostLines } from '../../data'
import { NotYet } from '../../ui/Toast'
import { BackLink, CarCard, Stepper } from '../../ui/parts'
import { specs as s } from './carSpecs'

export function BuyerCost() {
  return (
    <div className="page container container-narrow">
      <Stepper current={4} />
      <h1>What it costs to bring this car to Sweden</h1>
      <p className="lead-left">Change any value to use your own numbers, e.g. a real transport quote.</p>
      <CarCard
        sub="From the ad you checked"
        specs={[s.brand, s.modelShort, s.registration, s.mileage, s.power, s.fuel, s.gearbox, s.country, s.asking]}
        action={<Link to="/buyer/details" className="btn">Edit details</Link>}
      />

      <div className="grid-main" style={{ gridTemplateColumns: 'minmax(0, 1.7fr) minmax(0, 1fr)' }}>
        <div className="stack">
          <section className="card">
            <ul className="cost-list">
              {buyerCostLines.map((l) => (
                <li key={l.label}>
                  <div>
                    <strong style={{ fontWeight: 500 }}>{l.label}</strong>
                    <p className="muted">{l.note}</p>
                  </div>
                  <span className="cost-amount">
                    {l.reset && <NotYet className="link-btn">Reset to our estimate</NotYet>}
                    <NotYet className="link-btn">Edit</NotYet>
                    <span className="value">{l.amount}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="total">
              <span>Total in Sweden (estimate)</span>
              <span className="total-amount">186 400 kr</span>
            </div>
          </section>
          <section className="notice notice-info">
            <strong>Buying from outside the EU, e.g. Switzerland?</strong>
            <p>
              Swedish VAT (25%) is added, and usually 10% customs duty. Cars made in the EU can be duty-free with a proof of
              origin. See the import checklist and Tullverket.
            </p>
          </section>
          <p className="footnote" style={{ margin: 0 }}>
            All costs are estimates. Check the rules with Transportstyrelsen, Skatteverket and Tullverket before you buy.
          </p>
        </div>

        <aside className="stack">
          <section className="card card-small">
            <h3>Cheaper than buying in Sweden?</h3>
            <p className="muted">Enter the price of a similar car you have seen in Sweden, e.g. on Blocket.</p>
            <label className="label" htmlFor="se-price" style={{ marginTop: '0.8rem' }}>Price in Sweden</label>
            <div className="input-wrap">
              <input id="se-price" className="input" defaultValue="205 000" />
              <span className="unit">kr</span>
            </div>
            <div className="save-box">
              <strong>You save about 18 600 kr</strong>
              <span>205 000 kr in Sweden − 186 400 kr total import cost</span>
            </div>
          </section>
          <section className="card card-small">
            <h3>What do I need to do?</h3>
            <p className="muted" style={{ marginBottom: '0.8rem' }}>7 steps from paying the seller to Swedish plates.</p>
            <Link to="/buyer/checklist" className="btn btn-block">Open the import checklist</Link>
          </section>
        </aside>
      </div>

      <div className="footer-bar">
        <BackLink to="/buyer/result" />
        <Link to="/buyer/countries" className="btn btn-primary">Is it cheaper in another country? →</Link>
      </div>
    </div>
  )
}
