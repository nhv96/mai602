import { Link } from 'react-router'
import { adText } from '../../data'
import { Stepper } from '../../ui/Stepper'

export function BuyerPaste() {
  return (
    <div className="page container">
      <Stepper current={1} />
      <h1>Paste the ad you found</h1>
      <p className="lead-left">
        Copy all the text on the ad page (Ctrl+A, then Ctrl+C) and paste it below. We only read what you paste – nothing
        is collected from the ad sites.
      </p>

      <div className="grid-2">
        <section className="card">
          <label className="label" htmlFor="ad-text">
            Ad text
          </label>
          <textarea id="ad-text" className="textarea" rows={9} defaultValue={adText} />
          <p className="hint">Works with ads in German, Dutch, French, Italian, Spanish and English.</p>
          <div className="actions">
            <Link to="/buyer/details" className="btn btn-primary">
              Read the ad →
            </Link>
            <button type="button" className="btn btn-link">
              Enter details yourself
            </button>
          </div>
        </section>

        <aside className="stack">
          <section className="card card-small">
            <h3>What happens next?</h3>
            <ol className="plain-list">
              <li>The AI reads the brand, model, year, mileage, power and price from the text.</li>
              <li>You check what it read and correct anything that is wrong.</li>
              <li>We estimate a fair price and the total cost in Sweden.</li>
            </ol>
          </section>
          <section className="notice notice-blue">
            <strong>Your data</strong>
            <p>The AI runs on our own server. The ad text is not stored after the estimate.</p>
          </section>
        </aside>
      </div>
    </div>
  )
}
