import { isTransparent } from '../../variant'
import { Link } from 'react-router'
import { capitalize, countryName } from '../../ui/format'
import { BackLink, CarCard, Confidence, Stepper } from '../../ui/parts'
import { useCheck } from './CheckProvider'
import { specsOf } from './carSpecs'

// Shown when the model has no data for the car (unknown brand or model, a year or country outside the data).
export function BuyerNoEstimate() {
  const transparent = isTransparent()
  const { answer } = useCheck()
  const request = answer?.request
  const reason = answer?.result.status === 'no_estimate' ? answer.result.reason : null

  let why = 'Our data covers cars first registered 2016–2026 in 8 countries, so any number we gave would be a guess.'
  if (request && reason === 'unknown_car') {
    why = `${capitalize(request.make)} ${capitalize(request.model_group)} is not in our data, so any number we gave would be a guess.`
  } else if (request && reason === 'not_enough_data') {
    why =
      request.reg_year < 2016
        ? `Our data covers cars first registered 2016–2026. A car from ${request.reg_year} is not in it, so any number we gave would be a guess.`
        : `${countryName(request.seller_country)} is not one of the 8 countries in our data, so any number we gave would be a guess.`
  }

  if (!transparent) why = 'Please check the details of the car.'

  return (
    <div className="page container container-narrow">
      <Stepper current={3} />
      {request && (
        <CarCard
          sub="From the ad you checked"
          specs={specsOf(request, answer?.askingEur ?? null)}
          action={
            <Link to="/buyer/details" className="btn">
              Edit details
            </Link>
          }
        />
      )}
      <section className="card">
        {transparent && (
          <p style={{ marginBottom: '0.9rem' }}>
            <Confidence level="low" text="No estimate possible" />
          </p>
        )}
        <h1 style={{ fontSize: '1.7rem' }}>We can't estimate this car yet</h1>
        <p className="muted-lg" style={{ margin: '0.75rem 0 1rem' }}>{why}</p>
        <h3>What you can do</h3>
        <ul className="muted-lg" style={{ display: 'grid', gap: '0.4rem', paddingLeft: '1.1rem' }}>
          <li style={{ listStyle: 'disc' }}>Check the details: maybe the model, year or country was read wrongly.</li>
          {transparent && <li style={{ listStyle: 'disc' }}>Read how the price is estimated and which data we have.</li>}
        </ul>
      </section>
      <div className="footer-bar">
        <BackLink to="/buyer/details" />
        <div className="right">
          {transparent && <Link to="/how-it-works" className="btn">How is the price estimated?</Link>}
          <Link to="/buyer/details" className="btn btn-primary">Check the details</Link>
        </div>
      </div>
    </div>
  )
}
