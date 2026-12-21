import { useState } from 'react'
import { Link } from 'react-router'
import { factors, range, similarAds } from '../../data'
import { ReportLink } from '../../ui/DetailsForm'
import { useToast } from '../../ui/Toast'
import { BackLink, CarCard, Confidence, RangeBar, Stepper, Tag } from '../../ui/parts'
import { specs as s } from './carSpecs'

export function BuyerResult() {
  const toast = useToast()
  const [showAds, setShowAds] = useState(false)
  const [warningSeen, setWarningSeen] = useState(false)

  return (
    <div className="page container container-narrow">
      <Stepper current={3} />
      <CarCard
        sub="From the ad you checked"
        specs={[s.brand, s.modelShort, s.registration, s.mileage, s.power, s.fuel, s.gearbox, s.country, s.askingBoth]}
        action={
          <Link to="/buyer/details" className="btn">
            Edit details
          </Link>
        }
      />

      <section className="card">
        <div className="result-head">
          <Tag kind="green">Below market</Tag>
          <Confidence level="high" text="High confidence · 34 445 similar ads" />
        </div>
        <h1 className="result-title">This price is about 20% below what similar cars cost</h1>
        <p className="muted-lg">Asking 15 900 € · fair price in Germany 17 580 – 22 440 €, most likely about 20 100 €</p>
        <p className="muted-lg">In kronor: fair price 193 400 – 246 800 kr, most likely 221 100 kr (1 € = 11.00 kr).</p>
        <RangeBar {...range} />
        <div className="range-foot">
          <span>8 out of 10 similar cars are priced inside the blue range.</span>
          <span className="range-foot-links">
            <Link to="/how-it-works">How is this estimated?</Link>
            <Link to="/how-it-works">Model v1.2 · ads from autumn 2026 · updated 15 Dec 2026</Link>
          </span>
        </div>
      </section>

      {!warningSeen && (
        <section className="notice notice-warn notice-icon notice-pulse" style={{ margin: '1.1rem 0', borderColor: '#c2701a' }}>
          <span className="icon icon-orange" aria-hidden="true">!</span>
          <div>
            <strong>Much cheaper than normal – check before you pay</strong>
            <p>
              Very low prices can be a sign of hidden damage or a scam. Ask for the service book and vehicle history, and
              never pay in advance to an unknown seller.
            </p>
            <button type="button" className="link-btn small" onClick={() => setWarningSeen(true)}>
              Got it – I will check before I pay
            </button>
          </div>
        </section>
      )}

      <div className="grid-main" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', marginTop: warningSeen ? '1.1rem' : 0 }}>
        <section className="card">
          <h3>Why this price?</h3>
          <p className="muted">How each detail moves the estimate, compared with an average car in our data:</p>
          <ul className="factors">
            {factors.map((f) => (
              <li key={f.label}>
                <span>{f.label}</span>
                <span>
                  <span
                    className={`factor-bar ${f.percent < 0 ? 'factor-bad' : 'factor-good'}`}
                    style={{ width: `${(Math.abs(f.percent) / 11) * 100}%` }}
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
            <span>Was this explanation helpful?</span>
            <span style={{ display: 'flex', gap: '0.6rem' }}>
              <button type="button" className="btn" onClick={() => toast('answer')}>Yes</button>
              <button type="button" className="btn" onClick={() => toast('answer')}>No</button>
            </span>
          </div>
          <p className="muted">Your answer only improves the explanations. It is not linked to you.</p>
          <p style={{ marginTop: '0.6rem' }}>
            <ReportLink label="The price looks wrong? Report it" />
          </p>
        </section>

        <section className="card card-small">
          {showAds ? (
            <>
              <h3>3 similar ads from our dataset</h3>
              <ul className="factors" style={{ margin: '0.5rem 0' }}>
                {similarAds.map((ad) => (
                  <li key={ad} style={{ display: 'block' }}>{ad}</li>
                ))}
              </ul>
              <p className="muted">Collected in autumn 2026. These ads may no longer be online.</p>
              <button type="button" className="link-btn small" style={{ marginTop: '0.6rem' }} onClick={() => setShowAds(false)}>
                Close
              </button>
            </>
          ) : (
            <>
              <h3>Similar ads from our dataset</h3>
              <p className="muted">Ads collected in autumn 2026 that the estimate is based on. They may no longer be online.</p>
              <button type="button" className="link-btn small" style={{ marginTop: '0.6rem' }} onClick={() => setShowAds(true)}>
                Show 3 similar ads ↓
              </button>
            </>
          )}
        </section>
      </div>

      <div className="footer-bar">
        <BackLink to="/buyer/details" />
        <div className="right">
          <Link to="/buyer/countries" className="btn">Compare countries</Link>
          <Link to="/buyer/cost" className="btn btn-primary">See total cost in Sweden →</Link>
        </div>
      </div>
    </div>
  )
}
