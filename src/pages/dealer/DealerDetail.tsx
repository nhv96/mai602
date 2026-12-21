import { useState } from 'react'
import { Link } from 'react-router'
import { dealerCostLines, factors, range, similarAds } from '../../data'
import { ReportLink } from '../../ui/DetailsForm'
import { NotYet } from '../../ui/Toast'
import { BackLink, CarCard, Confidence, RangeBar, Tag } from '../../ui/parts'
import { SettingsChips } from './Chips'
import { specs as s } from '../buyer/carSpecs'

export function DealerDetail() {
  const [details, setDetails] = useState(false)
  const [ads, setAds] = useState(false)

  return (
    <div className="page container container-narrow">
      <div className="title-row">
        <h1>Ad detail</h1>
        <NotYet className="btn">Add to watchlist</NotYet>
      </div>
      <CarCard
        sub="From the ad in row 1"
        specs={[s.brand, s.model, s.registration, s.mileage, s.power, s.fuel, s.gearbox, s.country, s.asking]}
        action={<Link to="/dealer/edit" className="btn">Edit details</Link>}
      />
      <SettingsChips />

      <div className="grid-main" style={{ gridTemplateColumns: 'minmax(0, 1.65fr) minmax(0, 1fr)' }}>
        <div className="stack">
          <section className="card">
            <div className="verdict-row">
              <Tag kind="green">−20% below market</Tag>
              <Confidence level="high" text="High confidence" />
            </div>
            <RangeBar {...range} />
            <div className="why-row">
              <span>Why: age −11%, automatic +6%, mileage −4%, power +3%</span>
              <span className="links">
                <button type="button" className="link-btn small" onClick={() => setDetails((v) => !v)}>
                  {details ? 'Hide details ↑' : 'Show details ↓'}
                </button>
                <ReportLink label="Report a wrong value" />
              </span>
            </div>
            {details && (
              <ul className="expand factors">
                {factors.map((f) => (
                  <li key={f.label} style={{ gridTemplateColumns: 'minmax(0, 1fr) 3rem' }}>
                    <span>{f.label}</span>
                    <strong className={f.percent < 0 ? 'bad' : 'good'}>{f.percent < 0 ? '−' : '+'}{Math.abs(f.percent)}%</strong>
                  </li>
                ))}
              </ul>
            )}
            <div className="why-row" style={{ background: 'none', padding: '0.7rem 0 0' }}>
              <span className="muted">Based on 34 445 ads · 12 similar ads from our dataset in DE (±10 000 km)</span>
              <button type="button" className="link-btn small" onClick={() => setAds((v) => !v)}>
                {ads ? 'Close ↑' : 'View ↓'}
              </button>
            </div>
            {ads && (
              <div className="expand">
                <strong>3 similar ads from our dataset</strong>
                <ul>{similarAds.map((a) => <li key={a}>{a}</li>)}</ul>
                <p className="muted">Collected in autumn 2026. These ads may no longer be online.</p>
              </div>
            )}
          </section>

          <section className="card">
            <h2>Cost to Sweden</h2>
            <ul className="cost-list">
              {dealerCostLines.map((l) => (
                <li key={l.label}>
                  <span>{l.label}</span>
                  <span className="cost-amount">
                    <NotYet className="link-btn">Edit</NotYet>
                    <span className="value" style={{ minWidth: '6rem' }}>{l.amount}</span>
                  </span>
                </li>
              ))}
              <li>
                <strong>Total cost in Sweden</strong>
                <strong style={{ fontSize: '1.15rem' }}>187 800 kr</strong>
              </li>
            </ul>
          </section>
        </div>

        <aside>
          <section className="card">
            <h2>Margin calculator</h2>
            <label className="label" htmlFor="resale">Expected resale price in Sweden</label>
            <div className="input-wrap"><input id="resale" className="input" defaultValue="215 000" /><span className="unit">kr</span></div>
            <p className="inline-hint">✓ Within the usual Swedish range for this car</p>
            <label className="label" htmlFor="own">Own costs (preparation, warranty)</label>
            <div className="input-wrap"><input id="own" className="input" defaultValue="8 000" /><span className="unit">kr</span></div>
            <hr className="form-divider" />
            <div className="calc-row"><span>Resale price</span><strong>215 000 kr</strong></div>
            <div className="calc-row"><span>− Total cost in Sweden</span><strong>187 800 kr</strong></div>
            <div className="calc-row"><span>− Own costs</span><strong>8 000 kr</strong></div>
            <div className="margin-box">
              <span>Margin<small>8.9% of resale price</small></span>
              <span className="big">+19 200 kr</span>
            </div>
            <p className="muted">
              Based on the asking price. The ad is 1 680 € below even the low end of the fair range: room to negotiate is small,
              but check the car carefully.
            </p>
          </section>
        </aside>
      </div>

      <div className="footer-bar">
        <BackLink to="/dealer/results" />
        <Link to="/dealer/countries" className="btn btn-primary">Compare countries for this car →</Link>
      </div>
    </div>
  )
}
