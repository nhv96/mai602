import { Link } from 'react-router'
import { detailFields } from '../../data'
import { Stepper } from '../../ui/Stepper'

export function BuyerDetails() {
  return (
    <div className="page container">
      <Stepper current={2} />
      <h1>Check what we read from the ad</h1>
      <p className="lead-left">Everything can be changed. The estimate is only as good as these details.</p>

      <div className="notice notice-yellow">
        <strong>We read 9 details. Please check the 1 marked in yellow.</strong>
        <p>The power was written in kW in the ad, so we converted it to horsepower.</p>
      </div>

      <section className="card">
        <div className="form-grid">
          {detailFields.map((f) => (
            <div key={f.label} className={f.warn ? 'field field-warn' : 'field'}>
              <label className="label" htmlFor={f.label}>
                {f.label}
              </label>
              <div className="input-wrap">
                <input id={f.label} className="input" defaultValue={f.value} />
                {f.unit && <span className="unit">{f.unit}</span>}
              </div>
              <p className="field-note">{f.note}</p>
            </div>
          ))}
        </div>
        <p className="card-footer">
          Accident-free: Yes (found in the ad) &nbsp;·&nbsp; Read by: local AI model, checked against the ad text
        </p>
      </section>

      <div className="actions">
        <Link to="/buyer/paste" className="btn btn-link">
          ← Back
        </Link>
        <Link to="/buyer/result" className="btn btn-primary">
          Estimate the price →
        </Link>
      </div>
    </div>
  )
}
