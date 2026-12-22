import { useState } from 'react'
import { useNavigate } from 'react-router'
import { NotYet } from '../../ui/Toast'
import { useCheck } from '../buyer/CheckProvider'
import { isLink } from '../buyer/listing'
import { splitAds } from './dealerCalc'
import { useDealer } from './DealerProvider'

export function DealerCheck() {
  const navigate = useNavigate()
  const { settings, setSettings, checkAds } = useDealer()
  const { assumptions } = useCheck()
  const [text, setText] = useState('')
  const blocks = splitAds(text)
  const count = blocks.length
  const hasLink = blocks.some(isLink)

  return (
    <div className="page container">
      <h1>Check ads</h1>
      <p className="lead-left">Paste one or more ads, separated by an empty line, or upload a list.</p>

      <div className="grid-main" style={{ gridTemplateColumns: 'minmax(0, 1.85fr) minmax(0, 1fr)' }}>
        <div>
          <section className="card">
            <label className="label" htmlFor="ads" style={{ display: 'none' }}>Ads</label>
            <textarea id="ads" className={`textarea${hasLink ? ' textarea-error' : ''}`} style={{ minHeight: 190 }} value={text} onChange={(e) => setText(e.target.value)} />
            {hasLink && (
              <div className="notice notice-red" role="alert" style={{ marginTop: '0.9rem' }}>
                <strong>We can't open links yet</strong>
                <p>
                  One of the pasted ads is a link. Open the ad, copy all its text (Ctrl+A, Ctrl+C) and paste it here instead,
                  or remove the link.
                </p>
              </div>
            )}
            {count > 0 && !hasLink && (
              <div className="notice notice-green" style={{ marginTop: '0.9rem' }}>
                ✓ {count} ad{count > 1 ? 's' : ''} found. We read the details when you check them.
              </div>
            )}
          </section>
        </div>

        <div>
          <section className="card settings-card">
            <h3>Settings for this check</h3>
            <ul className="settings-list">
              <li>
                <div>
                  <label htmlFor="scheme">Buyer</label>
                  <span className="sub">VAT-registered company: import VAT is handled by your company</span>
                </div>
                <span className="val">
                  <select id="scheme" className="input" value={settings.scheme} onChange={(e) => setSettings({ ...settings, scheme: e.target.value as typeof settings.scheme })}>
                    <option value="margin">Margin scheme (used cars)</option>
                    <option value="deductible">Deductible VAT</option>
                  </select>
                </span>
              </li>
              <li>
                <div>Transport<span className="sub">Example rates; change them per car on the detail page</span></div>
                <span className="val">Example rates</span>
              </li>
              <li>
                <div><label htmlFor="own">Own costs per car</label><span className="sub">Preparation, warranty, admin</span></div>
                <span className="val">
                  <span className="input-wrap" style={{ width: '8rem' }}>
                    <input
                      id="own"
                      className="input"
                      inputMode="numeric"
                      value={settings.ownCostsSek}
                      onChange={(e) => setSettings({ ...settings, ownCostsSek: Number(e.target.value.replace(/\D/g, '')) })}
                    />
                    <span className="unit">kr</span>
                  </span>
                </span>
              </li>
              <li>
                <div>Exchange rate<span className="sub">Fixed in this prototype</span></div>
                <span className="val">1 € = {assumptions.sekPerEur.toFixed(2)} kr</span>
              </li>
            </ul>
          </section>
          <p className="muted" style={{ marginTop: '0.6rem' }}>These settings stay visible on the results page.</p>
        </div>
      </div>

      <div className="footer-bar" style={{ justifyContent: 'flex-end' }}>
        <div className="right">
          <NotYet className="btn">Upload list (.csv)</NotYet>
          <button
            type="button"
            className="btn btn-primary"
            disabled={count === 0 || hasLink}
            onClick={() => {
              checkAds(text)
              navigate('/dealer/results')
            }}
          >
            {count > 1 ? `Check ${count} ads →` : 'Check ad →'}
          </button>
        </div>
      </div>
    </div>
  )
}
