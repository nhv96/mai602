import { isTransparent } from '../../variant'
import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { useModel } from '../../model/ModelProvider'
import type { CountryPrice } from '../../model/types'
import { capitalize, countryName, eur, sek } from '../../ui/format'
import { BackLink, CarCard, Confidence, Tag } from '../../ui/parts'
import { NotYet } from '../../ui/Toast'
import { useCheck } from '../buyer/CheckProvider'
import { isImportCountry } from '../buyer/buyerCost'
import { specsOf } from '../buyer/carSpecs'
import { SettingsChips } from './Chips'
import { dealerCost } from './dealerCalc'
import { useDealer } from './DealerProvider'

export function DealerCountries() {
  const transparent = isTransparent()
  const [params] = useSearchParams()
  const model = useModel()
  const { find, settings, rows: allRows } = useDealer()
  const { assumptions } = useCheck()
  const row = find(params.get('row')) ?? allRows[0]
  const answer = row?.answer ?? null
  const request = answer?.request
  const [prices, setPrices] = useState<CountryPrice[] | null | undefined>(undefined)
  const [attempt, setAttempt] = useState(0)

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
    return prices
      .flatMap((p) => {
        const country = p.country
        if (!isImportCountry(country)) return []
        return [{ p, total: dealerCost(answer, country, p.mid, assumptions, settings, true).totalSek }]
      })
      .sort((x, y) => x.total - y.total)
  }, [answer, prices, assumptions, settings])

  if (!row || !answer || !request) return <Navigate to="/dealer/check" replace />
  const min = rows[0]?.total ?? 0

  return (
    <div className="page container">
      <div className="title-row">
        <div>
          <h1>Compare countries</h1>
          <p className="muted-lg">Sorted by total cost in Sweden, for the typical car, not for one ad.</p>
        </div>
        <NotYet className="btn">Export to Excel</NotYet>
      </div>
      <CarCard
        sub="The car we compare across countries"
        specs={specsOf(request, null).filter(([l]) => l !== 'Country')}
        action={<Link to={`/dealer/edit?row=${row.id}`} className="btn">Change car</Link>}
      />
      <SettingsChips />

      {prices === undefined && <p className="muted-lg" role="status">Getting prices for all countries…</p>}
      {prices === null && (
        <section className="notice notice-red" role="alert">
          <strong>We could not get the prices right now</strong>
          <p>The price service did not answer.</p>
          <button type="button" className="link-btn small" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
        </section>
      )}

      {rows.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Country</th>
                <th className="num">{transparent ? 'Fair price (mid)' : 'Price'}</th>
                {transparent && <th>8-in-10 range</th>}
                <th className="num sorted">Total in Sweden ↑</th>
                <th className="num">vs. cheapest</th>
                {transparent && <th>Confidence</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ p, total }, i) => (
                <tr key={p.country} className={i === 0 ? 'row-best' : ''}>
                  <td>
                    <strong>{countryName(p.country)}</strong>
                    <span className="car-detail">{p.country}{p.country === 'CH' ? ' · outside the EU' : ''}</span>
                    {p.country === 'CH' && <span className="tags"><Tag kind="orange">+ duty if not EU-made</Tag></span>}
                  </td>
                  <td className="num">{eur(p.mid)}</td>
                  {transparent && <td>{eur(p.low)} – {eur(p.high)}</td>}
                  <td className="num"><strong>{sek(total)}</strong></td>
                  <td className={`num${i === 0 ? ' good' : ''}`} style={i === 0 ? { fontWeight: 700 } : undefined}>
                    {i === 0 ? 'cheapest' : `+${sek(total - min)}`}
                  </td>
                  {transparent && <td><Confidence level={p.confidence} text={capitalize(p.confidence)} /></td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="note-line">
        Switzerland: duty {assumptions.dutyPct}% (unverified) is included; import VAT is treated as deductible for a VAT-registered
        company. Cars made in the EU can be duty-free with a proof of origin.
        {transparent && ' Confidence: High = many similar ads and a narrow range; Medium = fewer ads or a wider range; Low = rough guide only.'}
      </p>

      <div className="footer-bar">
        <BackLink to={`/dealer/detail?row=${row.id}`} />
        <Link to="/dealer/results" className="btn btn-primary">Back to results</Link>
      </div>
    </div>
  )
}
