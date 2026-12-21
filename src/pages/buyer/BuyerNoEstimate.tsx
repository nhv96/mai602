import { Link } from 'react-router'
import { BackLink, CarCard, Confidence, Stepper } from '../../ui/parts'

// The error page for a car outside our data. Not reached by the normal journey: open /buyer/no-estimate.
export function BuyerNoEstimate() {
  return (
    <div className="page container container-narrow">
      <Stepper current={3} />
      <CarCard
        sub="From the ad you checked"
        specs={[
          ['Brand', 'Škoda'],
          ['Model', 'Octavia 2.0 TDI'],
          ['First registration', '03/2014'],
          ['Mileage', '148 000 km'],
          ['Power', '150 hp'],
          ['Fuel', 'Diesel'],
          ['Gearbox', 'Manual'],
          ['Country', 'Poland'],
          ['Asking price', '7 900 €'],
        ]}
        action={
          <Link to="/buyer/details" className="btn">
            Edit details
          </Link>
        }
      />
      <section className="card">
        <p style={{ marginBottom: '0.9rem' }}>
          <Confidence level="low" text="No estimate possible" />
        </p>
        <h1 style={{ fontSize: '1.7rem' }}>We can't estimate this car yet</h1>
        <p className="muted-lg" style={{ margin: '0.75rem 0 1rem' }}>
          Our data covers cars first registered 2016–2026 in 8 countries. Poland and cars from 2014 are not in it, so any
          number we gave would be a guess.
        </p>
        <h3>What you can do</h3>
        <ul className="muted-lg" style={{ display: 'grid', gap: '0.4rem', paddingLeft: '1.1rem' }}>
          <li style={{ listStyle: 'disc' }}>Compare a 2016 Octavia in Germany to get a rough idea.</li>
          <li style={{ listStyle: 'disc' }}>Check the details: maybe the year or country was read wrongly.</li>
          <li style={{ listStyle: 'disc' }}>Read how the price is estimated and which data we have.</li>
        </ul>
      </section>
      <div className="footer-bar">
        <BackLink to="/buyer/details" />
        <div className="right">
          <Link to="/how-it-works" className="btn">How is the price estimated?</Link>
          <Link to="/buyer/countries" className="btn btn-primary">Compare countries instead →</Link>
        </div>
      </div>
    </div>
  )
}
