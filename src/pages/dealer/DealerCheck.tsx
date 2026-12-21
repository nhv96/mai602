import { useState } from 'react'
import { useNavigate } from 'react-router'
import { dealerAdsText } from '../../data'
import { NotYet } from '../../ui/Toast'

export function DealerCheck() {
  const navigate = useNavigate()
  const [text, setText] = useState(dealerAdsText)

  return (
    <div className="page container">
      <h1>Check ads</h1>
      <p className="lead-left">Paste one or more ads, separated by an empty line, or upload a list.</p>

      <div className="grid-main" style={{ gridTemplateColumns: 'minmax(0, 1.85fr) minmax(0, 1fr)' }}>
        <div>
          <section className="card">
            <label className="label" htmlFor="ads" style={{ display: 'none' }}>Ads</label>
            <textarea id="ads" className="textarea" style={{ minHeight: 190 }} value={text} onChange={(e) => setText(e.target.value)} />
            {text.trim() && (
              <div className="notice notice-green" style={{ marginTop: '0.9rem' }}>
                ✓ 3 car ads found. 1 is from outside the EU (Switzerland).
              </div>
            )}
          </section>
        </div>

        <div>
          <section className="card settings-card">
            <h3>Settings for this check</h3>
            <ul className="settings-list">
              <li>
                <div>Buyer<span className="sub">Import VAT handled by your company</span></div>
                <span className="val">VAT-registered</span>
              </li>
              <li>
                <div>Transport<span className="sub">Or your own price list</span></div>
                <span className="val"><NotYet className="link-btn">Edit</NotYet> Default rates</span>
              </li>
              <li>
                <div>Own costs per car<span className="sub">Preparation, warranty, admin</span></div>
                <span className="val"><NotYet className="link-btn">Edit</NotYet> 8 000 kr</span>
              </li>
              <li>
                <div>Exchange rate<span className="sub">Today's rate</span></div>
                <span className="val"><NotYet className="link-btn">Edit</NotYet> 1 € = 11.00 kr</span>
              </li>
            </ul>
          </section>
          <p className="muted" style={{ marginTop: '0.6rem' }}>These settings stay visible on the results page.</p>
        </div>
      </div>

      <div className="footer-bar" style={{ justifyContent: 'flex-end' }}>
        <div className="right">
          <NotYet className="btn">Upload list (.csv)</NotYet>
          <button type="button" className="btn btn-primary" disabled={!text.trim()} onClick={() => navigate('/dealer/results')}>
            Check 3 ads →
          </button>
        </div>
      </div>
    </div>
  )
}
