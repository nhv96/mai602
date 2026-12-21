import { Link } from 'react-router'
import { countries } from '../../data'
import { NotYet } from '../../ui/Toast'
import { BackLink, CarCard, Confidence, Stepper } from '../../ui/parts'
import { specs as s } from './carSpecs'

const MIN = 234000
const MAX = 353600

export function BuyerCountries() {
  return (
    <div className="page container container-narrow">
      <Stepper current={5} />
      <h1>Where is this car cheapest?</h1>
      <p className="lead-left">Typical total in Sweden = fair price in that country + transport + Swedish fees. It is not the price of your ad.</p>
      <CarCard
        sub="The car we compare across countries"
        specs={[s.brand, s.modelShort, s.registration, s.mileage, s.power, s.fuel, s.gearbox]}
        action={<Link to="/buyer/details" className="btn">Change car</Link>}
      />
      <div className="settings-links">
        <span>Settings:</span>
        <NotYet className="link-btn small">Countries – all 8 ▾</NotYet>
        <NotYet className="link-btn small">Prices in € and kr ▾</NotYet>
        <NotYet className="link-btn small">Explanations – short ▾</NotYet>
      </div>

      <div className="stack" style={{ marginBottom: '1.1rem' }}>
        <div className="notice notice-green" style={{ fontWeight: 400 }}>
          <strong>Cheapest: Germany – about 17 600 kr less than France</strong>
          Based on the fair price for this kind of car in each country, not on one specific ad.
        </div>
        <div className="notice notice-green" style={{ fontWeight: 400 }}>
          <strong>Your ad: 186 400 kr in total for the Golf in Germany</strong>
          Your ad's asking price (15 900 €) is below the fair price, so your total is 47 600 kr lower than the typical German total of 234 000 kr.
        </div>
      </div>

      <section className="card rank-card">
        <ol className="rank">
          {countries.map((c, i) => (
            <li key={c.code} className={i === 0 ? 'rank-first' : ''}>
              <span className="rank-n">{i + 1}</span>
              <span className="rank-name">
                <strong>{c.name}</strong>
                <span>Fair price {c.fair} ({c.fairKr})</span>
                <span>{c.ads} ads in our data</span>
              </span>
              <span className="rank-conf rank-fair">
                <Confidence level={c.level} text={`${c.level[0].toUpperCase()}${c.level.slice(1)} confidence`} />
                <span>{c.levelNote}</span>
              </span>
              <span className="rank-barcell">
                <span className="rank-bar" style={{ width: `${22 + ((c.totalNum - MIN) / (MAX - MIN)) * 78}%` }} />
              </span>
              <span className="rank-total">
                <strong>{c.total}</strong>
                <span>{c.outsideEu ? 'Incl. 25% VAT · +~33 000 kr duty if not EU-made' : c.difference}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <div className="footer-bar">
        <BackLink to="/buyer/cost" />
        <Link to="/buyer/paste" className="btn btn-primary">Check another ad →</Link>
      </div>
    </div>
  )
}
