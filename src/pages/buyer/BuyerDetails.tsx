import { Link, useSearchParams } from 'react-router'
import { DetailsForm } from '../../ui/DetailsForm'
import { BackLink, Stepper } from '../../ui/parts'

export function BuyerDetails() {
  const [params] = useSearchParams()
  const manual = params.get('manual') === '1'

  return (
    <div className="page container container-narrow">
      <Stepper current={2} />
      <h1>{manual ? 'Enter the car details' : 'Check what we read from the ad'}</h1>
      <p className="lead-left">Every field can be changed. Fields marked * are needed for an estimate; the others make the price range narrower.</p>
      <DetailsForm key={String(manual)} variant="buyer" manual={manual} />
      <div className="footer-bar">
        <BackLink to="/buyer/paste" />
        <Link to="/buyer/result" className="btn btn-primary">
          Estimate the price →
        </Link>
      </div>
    </div>
  )
}
