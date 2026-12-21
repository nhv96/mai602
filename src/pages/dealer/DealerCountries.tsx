import { Link } from 'react-router'
import { countries } from '../../data'
import { NotYet } from '../../ui/Toast'
import { BackLink, CarCard, Confidence, Tag } from '../../ui/parts'
import { SettingsChips } from './Chips'
import { specs as s } from '../buyer/carSpecs'

export function DealerCountries() {
  return (
    <div className="page container">
      <div className="title-row">
        <div>
          <h1>Compare countries</h1>
          <p className="muted-lg">Sorted by total cost in Sweden. Click a column to sort.</p>
        </div>
        <NotYet className="btn">Export to Excel</NotYet>
      </div>
      <CarCard
        sub="The car we compare across countries"
        specs={[s.brand, s.model, s.registration, s.mileage, s.power, s.fuel, s.gearbox]}
        action={<Link to="/dealer/edit" className="btn">Change car</Link>}
      />
      <SettingsChips />

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Country</th>
              <th className="num">Ads in data</th>
              <th className="num">Fair price (mid)</th>
              <th>8-in-10 range</th>
              <th className="num sorted">Total in Sweden ↑</th>
              <th className="num">vs. cheapest</th>
              <th>Confidence</th>
            </tr>
          </thead>
          <tbody>
            {countries.map((c, i) => (
              <tr key={c.code} className={i === 0 ? 'row-best' : ''}>
                <td>
                  <strong>{c.name}</strong>
                  <span className="car-detail">{c.code}{c.outsideEu ? ' · outside the EU' : ''}</span>
                  {c.outsideEu && <span className="tags"><Tag kind="orange">+ duty if not EU-made</Tag></span>}
                </td>
                <td className="num">{c.ads}</td>
                <td className="num">{c.fair}</td>
                <td>{c.range}</td>
                <td className="num"><strong>{c.total}</strong></td>
                <td className={`num${i === 0 ? ' good' : ''}`} style={i === 0 ? { fontWeight: 700 } : undefined}>{c.difference}</td>
                <td><Confidence level={c.level} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note-line">
        Switzerland includes 25% Swedish import VAT (deductible for VAT-registered companies) and no duty, assuming proof of EU
        origin; otherwise add about 33 000 kr. Medium/low = fewer similar ads or a wider range. Confidence: High = many similar ads
        and a narrow range; Medium = fewer ads or a wider range; Low = rough guide only.
      </p>

      <div className="footer-bar">
        <BackLink to="/dealer/detail" />
        <Link to="/dealer/results" className="btn btn-primary">Back to results</Link>
      </div>
    </div>
  )
}
