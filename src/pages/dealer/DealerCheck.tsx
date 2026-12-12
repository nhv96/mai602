import { Link } from 'react-router'
import { dealerAdsText, dealerSettings } from '../../data'

export function DealerCheck() {
  return (
    <div className="page container">
      <h1>Check ads</h1>
      <p className="lead-left">Paste one or more ads. Separate them with an empty line, or upload a list of links and texts.</p>

      <div className="grid-2">
        <section className="card">
          <textarea className="textarea" rows={9} defaultValue={dealerAdsText} aria-label="Ads" />
          <div className="actions">
            <Link to="/dealer/results" className="btn btn-primary">
              Check 3 ads →
            </Link>
            <button type="button" className="btn btn-outline">
              Upload list (.csv)
            </button>
            <span className="good found">3 ads found</span>
          </div>
        </section>

        <aside className="stack">
          <section className="card card-small">
            <h3>Settings for this check</h3>
            <ul className="settings">
              {dealerSettings.map((s) => (
                <li key={s.label}>
                  <div>
                    <strong>{s.label}</strong>
                    <p className="muted">{s.note}</p>
                  </div>
                  <div className="settings-value">
                    {s.editable && (
                      <button type="button" className="btn btn-link btn-tiny">
                        Edit
                      </button>
                    )}
                    <strong>{s.value}</strong>
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <section className="notice notice-blue">
            <strong>Tip</strong>
            <p>Add the Swedish resale price on the next screen to see the margin for each car.</p>
          </section>
        </aside>
      </div>
    </div>
  )
}
