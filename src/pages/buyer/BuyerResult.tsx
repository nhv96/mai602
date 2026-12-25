import { isTransparent } from '../../variant'
import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import { DEFAULT_ASSUMPTIONS } from '../../domain/assumptions'
import { isUnusuallyCheap, priceFlag } from '../../domain/flags'
import { useModel } from '../../model/ModelProvider'
import type { SimilarListing } from '../../model/types'
import { ReportLink } from '../../ui/DetailsForm'
import { capitalize, countryName, eur, sek } from '../../ui/format'
import { useToast } from '../../ui/Toast'
import { BackLink, CarCard, Confidence, RangeBar, Stepper, Tag } from '../../ui/parts'
import { useCheck } from './CheckProvider'
import { specsOf } from './carSpecs'
import { factorLabel } from './factors'
import { listingLine } from './listing'

const RATE = DEFAULT_ASSUMPTIONS.sekPerEur

export function BuyerResult() {
  const transparent = isTransparent()
  const toast = useToast()
  const model = useModel()
  const { answer } = useCheck()
  const [ads, setAds] = useState<SimilarListing[] | null>(null)
  const [loadingAds, setLoadingAds] = useState(false)
  const [warningSeen, setWarningSeen] = useState(false)

  if (!answer) return <Navigate to="/buyer/paste" replace />
  if (answer.result.status !== 'ok') return <Navigate to="/buyer/no-estimate" replace />

  const { request, askingEur: asking } = answer
  const e = answer.result.estimate
  const country = countryName(request.seller_country)
  const flag = asking === null ? null : priceFlag(asking, e)
  const diff = asking === null ? 0 : Math.round(Math.abs((asking - e.mid) / e.mid) * 100)
  const cheap = asking !== null && isUnusuallyCheap(asking, e)
  const axisMin = Math.floor((Math.min(e.low, asking ?? e.low) * 0.92) / 50) * 50
  const axisMax = Math.ceil((Math.max(e.high, asking ?? e.high) * 1.05) / 50) * 50
  const scale = Math.max(...e.explanation.map((f) => Math.abs(f.effect_percent)), 1)

  const compared = transparent ? 'what similar cars cost' : 'our price'
  const title =
    flag === 'below'
      ? `This price is about ${diff}% below ${compared}`
      : flag === 'above'
        ? `This price is about ${diff}% above ${compared}`
        : flag === 'fair'
          ? transparent
            ? 'This price is within the fair range for similar cars'
            : 'This price is close to our price'
          : `A fair price for this car is about ${eur(e.mid)}`

  const showAds = async () => {
    setLoadingAds(true)
    setAds(await model.similar(request, 3))
    setLoadingAds(false)
  }

  return (
    <div className="page container container-narrow">
      <Stepper current={3} />
      <CarCard
        sub="From the ad you checked"
        specs={specsOf(request, asking)}
        action={
          <Link to="/buyer/details" className="btn">
            Edit details
          </Link>
        }
      />

      <section className="card">
        <div className="result-head">
          {flag === 'below' && <Tag kind="green">Below market</Tag>}
          {flag === 'above' && <Tag kind="red">Above market</Tag>}
          {flag === 'fair' && <Tag kind="grey">Fair price</Tag>}
          {transparent && <Confidence level={e.confidence} text={`${capitalize(e.confidence)} confidence · ${e.confidence_reason}`} />}
        </div>
        <h1 className="result-title">{title}</h1>
        <p className="muted-lg">
          {asking !== null && `Asking ${eur(asking)} · `}fair price in {country}{' '}
          {transparent ? `${eur(e.low)} – ${eur(e.high)}, most likely about ${eur(e.mid)}` : eur(e.mid)}
        </p>
        <p className="muted-lg">
          In kronor: fair price {transparent && `${sek(e.low * RATE)} – ${sek(e.high * RATE)}, most likely `}
          {sek(e.mid * RATE)} (1 € = {RATE.toFixed(2)} kr).
        </p>
        {transparent && (<>
        <RangeBar axisMin={axisMin} axisMax={axisMax} asking={asking ?? undefined} low={e.low} mid={e.mid} high={e.high} />
        <div className="range-foot">
          <span>About 8 out of 10 similar cars are priced inside the blue range.</span>
          <span className="range-foot-links">
            <Link to="/how-it-works">How is this estimated?</Link>
            <Link to="/how-it-works">Based on ads from autumn 2026</Link>
          </span>
        </div>
        </>)}
      </section>

      {cheap && !warningSeen && (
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

      {!transparent && (
        <p style={{ marginTop: '0.6rem' }}>
          <ReportLink label="The price looks wrong? Report it" />
        </p>
      )}

      {transparent && (
      <div
        className="grid-main"
        style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', marginTop: !cheap || warningSeen ? '1.1rem' : 0 }}
      >
        <section className="card">
          <h3>Why this price?</h3>
          <p className="muted">How each detail moves the estimate, {e.explanation_baseline}:</p>
          <ul className="factors">
            {e.explanation.map((f) => (
              <li key={f.feature}>
                <span>{factorLabel(f, request)}</span>
                <span>
                  <span
                    className={`factor-bar ${f.effect_percent < 0 ? 'factor-bad' : 'factor-good'}`}
                    style={{ width: `${(Math.abs(f.effect_percent) / scale) * 100}%` }}
                  />
                </span>
                <strong className={f.effect_percent < 0 ? 'bad' : 'good'}>
                  {f.effect_percent < 0 ? '−' : '+'}
                  {Math.abs(Math.round(f.effect_percent))}%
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
          {ads ? (
            <>
              <h3>{ads.length ? `${ads.length} similar ads from our dataset` : 'No similar ads found'}</h3>
              <ul className="factors" style={{ margin: '0.5rem 0' }}>
                {ads.map((ad, i) => (
                  <li key={i} style={{ display: 'block' }}>{listingLine(ad)}</li>
                ))}
              </ul>
              <p className="muted">Collected in autumn 2026. These ads may no longer be online.</p>
              <button type="button" className="link-btn small" style={{ marginTop: '0.6rem' }} onClick={() => setAds(null)}>
                Close
              </button>
            </>
          ) : (
            <>
              <h3>Similar ads from our dataset</h3>
              <p className="muted">Ads collected in autumn 2026 that the estimate is based on. They may no longer be online.</p>
              <button type="button" className="link-btn small" style={{ marginTop: '0.6rem' }} disabled={loadingAds} onClick={showAds}>
                {loadingAds ? 'Loading…' : 'Show 3 similar ads ↓'}
              </button>
            </>
          )}
        </section>
      </div>
      )}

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
