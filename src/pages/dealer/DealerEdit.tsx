import { Link } from 'react-router'
import { DetailsForm } from '../../ui/DetailsForm'
import { BackLink } from '../../ui/parts'

export function DealerEdit() {
  return (
    <div className="page container container-narrow">
      <h1>Edit the details of row 1</h1>
      <p className="lead-left">Every field can be changed. Fields marked * are needed for an estimate; the others make the price range narrower.</p>
      <DetailsForm variant="dealer" />
      <div className="footer-bar">
        <BackLink to="/dealer/detail" />
        <Link to="/dealer/detail" className="btn btn-primary">Save and update the car →</Link>
      </div>
    </div>
  )
}
