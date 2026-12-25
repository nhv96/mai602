import { isTransparent } from '../../variant'
import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router'
import { rankByLanded } from '../../domain/ranking'
import { useModel } from '../../model/ModelProvider'
import type { CountryPrice } from '../../model/types'
import { capitalize, countryName, eur, sek } from '../../ui/format'
import { NotYet } from '../../ui/Toast'
import { BackLink, CarCard, Confidence, Stepper } from '../../ui/parts'
import { useCheck } from './CheckProvider'
import { isImportCountry, privateCost } from './buyerCost'
import { specsOf } from './carSpecs'

export function BuyerCountries() {
  const transparent = isTransparent()
  const model = useModel()
  const { answer, assumptions } = useCheck()
  const [prices, setPrices] = useState<CountryPrice[] | null | undefined>(undefined) // undefined = loading
  const [attempt, setAttempt] = useState(0)
  const request = answer?.request

  useEffect(() => {
    if (!request) return
    let alive = true
    setPrices(undefined)
    model.compare(request).then((p) => alive && setPrices(p))
    return () => {
      alive = false
    }
  }, [model, request, attempt])

  const rows = useMemo(() => {
    if (!answer || !prices) return []
    // The model's prices are asking prices with VAT, so the seller's VAT is not added again.
    const base = { ...answer, priceIncludesVat: true }
    const withCost = prices.flatMap((p) => {
      if (!isImportCountry(p.country)) return []
      const country = p.country
      const at = (price: number) => privateCost(base, country, price, assumptions).totalSek
      return [{ price: p, landed: { low: at(p.low), mid: at(p.mid), high: at(p.high) } }]
    })
    return rankByLanded(withCost)
  }, [answer, prices, assumptions])

  if (!answer || !request || answer.result.status !== 'ok') return <Navigate to="/buyer/paste" replace />

  const { askingEur } = answer
  const first = rows[0]
  const second = rows[1]
  const min = first?.landed.mid ?? 0
  const max = rows.length ? rows[rows.length - 1].landed.mid : 0
  const own = rows.find((r) => r.price.country === request.seller_country)
  const adTotal =
    askingEur !== null && isImportCountry(request.seller_country)
      ? privateCost(answer, request.seller_country, askingEur, assumptions).totalSek
      : null
  const nonEuNote = `Incl. ${assumptions.swedishVatPct}% VAT and ${assumptions.dutyPct}% duty (unverified)`

  return (
    <div className="page container container-narrow">
      <Stepper current={5} />
      <h1>Where is this car cheapest?</h1>
      <p className="lead-left">{transparent ? 'Typical total in Sweden = fair price in that country + transport + Swedish fees.' : 'Typical total in Sweden.'} It is not the price of your ad.</p>
      <CarCard
        sub="The car we compare across countries"
        specs={specsOf(request, null).filter(([label]) => label !== 'Country')}
        action={<Link to="/buyer/details" className="btn">Change car</Link>}
      />
      <div className="settings-links">
        <span>Settings:</span>
        <NotYet className="link-btn small">Countries – all 8 ▾</NotYet>
        <NotYet className="link-btn small">Prices in € and kr ▾</NotYet>
        {transparent && <NotYet className="link-btn small">Explanations – short ▾</NotYet>}
      </div>

      {prices === undefined && <p className="muted-lg" role="status">Getting prices for all countries…</p>}
      {prices === null && (
        <section className="notice notice-red" role="alert">
          <strong>We could not get the prices right now</strong>
          <p>The price service did not answer.</p>
          <button type="button" className="link-btn small" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
        </section>
      )}

      {first && (
        <div className="stack" style={{ marginBottom: '1.1rem' }}>
          <div className="notice notice-green" style={{ fontWeight: 400 }}>
            <strong>
              Cheapest: {countryName(first.price.country)}
              {second && ` – about ${sek(second.landed.mid - first.landed.mid)} less than ${countryName(second.price.country)}`}
            </strong>
            {transparent && 'Based on the fair price for this kind of car in each country, not on one specific ad.'}
            {transparent && first.tooClose && ' Some countries are too close to call: their price ranges overlap a lot.'}
          </div>
          {adTotal !== null && own && askingEur !== null && (
            <div className="notice notice-green" style={{ fontWeight: 400 }}>
              <strong>Your ad: {sek(adTotal)} in total for the {capitalize(request.model_group)} in {countryName(request.seller_country)}</strong>
              {adTotal <= own.landed.mid
                ? `Your ad's asking price (${eur(askingEur)}) is below the fair price, so your total is ${sek(own.landed.mid - adTotal)} lower than the typical total of ${sek(own.landed.mid)}.`
                : `Your ad's asking price (${eur(askingEur)}) is above the fair price, so your total is ${sek(adTotal - own.landed.mid)} higher than the typical total of ${sek(own.landed.mid)}.`}
            </div>
          )}
        </div>
      )}

      {rows.length > 0 && (
        <section className="card rank-card">
          <ol className="rank">
            {rows.map((r, i) => {
              const p = r.price
              const outsideEu = p.country === 'CH'
              return (
                <li key={p.country} className={i === 0 ? 'rank-first' : ''}>
                  <span className="rank-n">{r.rank}</span>
                  <span className="rank-name">
                    <strong>{countryName(p.country)}</strong>
                    <span>Fair price {eur(p.mid)} ({sek(p.mid * assumptions.sekPerEur)})</span>
                    {transparent && <span>{eur(p.low)} – {eur(p.high)}</span>}
                  </span>
                  <span className="rank-conf rank-fair">
                    {transparent && (<>
                    <Confidence level={p.confidence} text={`${capitalize(p.confidence)} confidence`} />
                    <span>{p.confidence_reason}</span>
                    </>)}
                  </span>
                  <span className="rank-barcell">
                    <span className="rank-bar" style={{ width: `${22 + (max > min ? ((r.landed.mid - min) / (max - min)) * 78 : 0)}%` }} />
                  </span>
                  <span className="rank-total">
                    <strong>{sek(r.landed.mid)}</strong>
                    <span>
                      {outsideEu ? nonEuNote : i === 0 ? 'cheapest' : `+${sek(r.landed.mid - min)}`}
                      {transparent && r.tooClose && ' · too close to call'}
                    </span>
                  </span>
                </li>
              )
            })}
          </ol>
        </section>
      )}

      <div className="footer-bar">
        <BackLink to="/buyer/cost" />
        <Link to="/buyer/paste" className="btn btn-primary">Check another ad →</Link>
      </div>
    </div>
  )
}
