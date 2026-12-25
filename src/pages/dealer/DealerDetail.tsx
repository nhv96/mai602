import { isTransparent } from '../../variant'
import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { useModel } from '../../model/ModelProvider'
import type { SimilarListing } from '../../model/types'
import { ReportLink } from '../../ui/DetailsForm'
import { eur, sek } from '../../ui/format'
import { BackLink, CarCard, Confidence, RangeBar, Tag } from '../../ui/parts'
import { useCheck } from '../buyer/CheckProvider'
import { CostLines } from '../buyer/CostLines'
import { specsOf } from '../buyer/carSpecs'
import { factorLabel } from '../buyer/factors'
import { listingLine } from '../buyer/listing'
import { SettingsChips } from './Chips'
import { viewRow } from './dealerCalc'
import { useDealer } from './DealerProvider'
import { isImportCountry } from '../buyer/buyerCost'
import type { CostLineKey } from '../../domain/landedCost'

export function DealerDetail() {
  const [params] = useSearchParams()
  const model = useModel()
  const { find, settings, setSettings, setResale, isWatched, toggleWatch, rows } = useDealer()
  const { assumptions } = useCheck()
  const [details, setDetails] = useState(false)
  const [ads, setAds] = useState<SimilarListing[] | null>(null)

  const transparent = isTransparent()
  const id = params.get('row')
  const row = find(id) ?? rows[0] // the menu link has no car: use the first one
  if (!row) return <Navigate to="/dealer/check" replace />
  const position = rows.findIndex((r) => r.id === row.id) + 1
  const v = viewRow(row, assumptions, settings)
  const a = row.answer
  const e = v.estimate
  const country = a?.request.seller_country

  const title = (
    <div className="title-row">
      <h1>Ad detail</h1>
      <button type="button" className="btn" onClick={() => toggleWatch(row.id)}>
        {isWatched(row.id) ? 'Remove from watchlist' : 'Add to watchlist'}
      </button>
    </div>
  )

  if (!a || !e) {
    return (
      <div className="page container container-narrow">
        {title}
        <section className="notice notice-info">
          <strong>
            {v.state === 'loading'
              ? transparent ? 'Reading the ad…' : 'Loading…'
              : v.state === 'no_estimate'
                ? 'We can\'t estimate this car'
                : 'We need more details for this car'}
          </strong>
          <p>
            {v.state === 'no_estimate'
              ? transparent
                ? 'The car is not in our data (2016–2026, 8 countries), so any number would be a guess. Check the details.'
                : 'Check the details.'
              : 'Fill in the fields marked * to get a price.'}
          </p>
        </section>
        <div className="footer-bar">
          <BackLink to="/dealer/results" />
          <Link to={`/dealer/edit?row=${row.id}`} className="btn btn-primary">Edit details</Link>
        </div>
      </div>
    )
  }

  const asking = v.asking
  const cost = v.cost
  const scale = Math.max(...e.explanation.map((f) => Math.abs(f.effect_percent)), 1)
  const axisMin = Math.floor((Math.min(e.low, asking ?? e.low) * 0.92) / 50) * 50
  const axisMax = Math.ceil((Math.max(e.high, asking ?? e.high) * 1.05) / 50) * 50
  const resale = v.resaleSek
  const note = (key: CostLineKey) =>
    key === 'carPrice' && asking !== null
      ? `${eur(asking)} at ${assumptions.sekPerEur.toFixed(2)} kr per €`
      : key === 'duty'
        ? `${assumptions.dutyPct}% (unverified; 0% only with proof of EU origin)`
        : ''
  const vatNote =
    cost?.vatCase === 'dealerMargin'
      ? 'Handled in the margin: VAT is paid only on resale minus purchase price'
      : cost?.vatCase === 'dealerDeductible'
        ? 'Deductible: handled by your company on resale'
        : 'Import VAT is treated as deductible for a VAT-registered company (unverified)'

  const showAds = async () => setAds(await model.similar(a.request, 3))

  return (
    <div className="page container container-narrow">
      {title}
      <CarCard
        sub={position > 0 ? `From the ad in row ${position}` : 'Saved car'}
        specs={specsOf(a.request, asking)}
        action={<Link to={`/dealer/edit?row=${row.id}`} className="btn">Edit details</Link>}
      />
      <SettingsChips />
      {transparent && row.saved && (
        <p className="muted" style={{ marginBottom: '0.8rem' }}>
          Saved {new Date(row.saved.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}: the range was {eur(row.saved.low)} – {eur(row.saved.high)}.
        </p>
      )}

      <div className="grid-main" style={{ gridTemplateColumns: 'minmax(0, 1.65fr) minmax(0, 1fr)' }}>
        <div className="stack">
          <section className="card">
            <div className="verdict-row">
              {v.flag === 'below' && <Tag kind="green">{Math.abs(v.diffPct!)}% below market</Tag>}
              {v.flag === 'above' && <Tag kind="red">+{v.diffPct}% above market</Tag>}
              {v.flag === 'fair' && <Tag kind="grey">Fair price</Tag>}
              {transparent && <Confidence level={e.confidence} text={`${e.confidence[0].toUpperCase()}${e.confidence.slice(1)} confidence`} />}
            </div>
            {!transparent && (
              <>
                <p className="muted-lg">
                  {asking !== null && `Asking ${eur(asking)} · `}fair price {eur(e.mid)}
                </p>
                <ReportLink label="Report a wrong value" />
              </>
            )}
            {transparent && (<>
            <RangeBar axisMin={axisMin} axisMax={axisMax} asking={asking ?? undefined} low={e.low} mid={e.mid} high={e.high} />
            <div className="why-row">
              <span>
                Why: {e.explanation.map((f) => `${factorLabel(f, a.request).toLowerCase()} ${f.effect_percent < 0 ? '−' : '+'}${Math.abs(Math.round(f.effect_percent))}%`).join(', ')}
              </span>
              <span className="links">
                <button type="button" className="link-btn small" onClick={() => setDetails((x) => !x)}>
                  {details ? 'Hide details ↑' : 'Show details ↓'}
                </button>
                <ReportLink label="Report a wrong value" />
              </span>
            </div>
            {details && (
              <ul className="expand factors">
                {e.explanation.map((f) => (
                  <li key={f.feature} style={{ gridTemplateColumns: 'minmax(0, 1fr) 3rem' }} title={`${Math.round((Math.abs(f.effect_percent) / scale) * 100)}% of the largest effect`}>
                    <span>{factorLabel(f, a.request)}</span>
                    <strong className={f.effect_percent < 0 ? 'bad' : 'good'}>{f.effect_percent < 0 ? '−' : '+'}{Math.abs(Math.round(f.effect_percent))}%</strong>
                  </li>
                ))}
              </ul>
            )}
            <div className="why-row" style={{ background: 'none', padding: '0.7rem 0 0' }}>
              <span className="muted">{e.confidence_reason}</span>
              <button type="button" className="link-btn small" onClick={() => (ads ? setAds(null) : showAds())}>
                {ads ? 'Close ↑' : 'Similar ads ↓'}
              </button>
            </div>
            {ads && (
              <div className="expand">
                <strong>{ads.length ? `${ads.length} similar ads from our dataset` : 'No similar ads found'}</strong>
                <ul>{ads.map((ad, i) => <li key={i}>{listingLine(ad)}</li>)}</ul>
                <p className="muted">Collected in autumn 2026. These ads may no longer be online.</p>
              </div>
            )}
            </>)}
          </section>

          <section className="card">
            <h2>Cost to Sweden</h2>
            {cost && country && isImportCountry(country) ? (
              <>
                <CostLines cost={cost} country={country} note={note} zeroVatNote={vatNote} />
                <ul className="cost-list">
                  <li>
                    <strong>Total cost in Sweden</strong>
                    <strong style={{ fontSize: '1.15rem' }}>{sek(cost.totalSek)}</strong>
                  </li>
                </ul>
              </>
            ) : (
              <p className="muted">Add the asking price in the car details to see the cost.</p>
            )}
          </section>
        </div>

        <aside>
          <section className="card">
            <h2>Margin calculator</h2>
            <label className="label" htmlFor="resale">Expected resale price in Sweden</label>
            <div className="input-wrap">
              <input id="resale" className="input" inputMode="numeric" value={row.resale} onChange={(ev) => setResale(row.id, ev.target.value)} />
              <span className="unit">kr</span>
            </div>
            {v.resaleLooksWrong && <p className="cell-error">Missing a zero? This is less than half of what the car costs in Sweden.</p>}
            <label className="label" htmlFor="own">Own costs (preparation, warranty)</label>
            <div className="input-wrap">
              <input
                id="own"
                className="input"
                inputMode="numeric"
                value={settings.ownCostsSek}
                onChange={(ev) => setSettings({ ...settings, ownCostsSek: Number(ev.target.value.replace(/\D/g, '')) })}
              />
              <span className="unit">kr</span>
            </div>
            <hr className="form-divider" />
            <div className="calc-row"><span>Resale price</span><strong>{resale !== null ? sek(resale) : '–'}</strong></div>
            <div className="calc-row"><span>− Total cost in Sweden</span><strong>{cost ? sek(cost.totalSek) : '–'}</strong></div>
            <div className="calc-row"><span>− Own costs</span><strong>{sek(settings.ownCostsSek)}</strong></div>
            <div className="margin-box">
              <span>
                Margin
                {v.margin !== null && resale ? <small>{((v.margin / resale) * 100).toFixed(1)}% of resale price</small> : null}
              </span>
              <span className="big">
                {v.margin !== null ? `${v.margin >= 0 ? '+' : '−'}${sek(Math.abs(v.margin))}` : 'Enter resale price'}
              </span>
            </div>
            <p className="muted">
              Based on the asking price.
              {v.unusuallyCheap && ` The ad is far below ${transparent ? 'even the low end of the fair range' : 'our price'}: check the car, its history and the seller carefully.`}
            </p>
          </section>
        </aside>
      </div>

      <div className="footer-bar">
        <BackLink to="/dealer/results" />
        <Link to={`/dealer/countries?row=${row.id}`} className="btn btn-primary">Compare countries for this car →</Link>
      </div>
    </div>
  )
}
