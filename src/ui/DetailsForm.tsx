import { useState } from 'react'
import { optionalFields, requiredFields, type DetailField } from '../data'
import { useToast } from './Toast'

function Field({ f, manual, checked }: { f: DetailField; manual: boolean; checked: boolean }) {
  const warn = f.warn && !checked && !manual
  const id = `f-${f.label.replace(/\W+/g, '-').toLowerCase()}`
  return (
    <div className={warn ? 'field-warn' : ''}>
      <label className="label" htmlFor={id}>
        {f.label}
        {f.required ? ' *' : ''}
      </label>
      <div className="input-wrap">
        <input id={id} className="input" defaultValue={manual ? '' : f.value} />
        {f.unit && <span className="unit">{f.unit}</span>}
      </div>
      {!manual && <p className="field-note">{checked && f.warn ? 'Checked by you' : f.note}</p>}
    </div>
  )
}

// The form shared by the private buyer ("Check what we read") and the dealer ("Edit row 1").
// manual = the user chose "Enter details manually": empty fields, no yellow warning.
export function DetailsForm({ variant, manual = false }: { variant: 'buyer' | 'dealer'; manual?: boolean }) {
  const [checked, setChecked] = useState(false)
  const toast = useToast()

  return (
    <>
      {!manual && !checked && (
        <section className="notice notice-warn" style={{ marginBottom: '1.1rem' }}>
          <strong>Please check 1 detail marked in yellow</strong>
          <p>The power was written in kW in the ad, so we converted it to horsepower.</p>
          <button
            type="button"
            className="link-btn small"
            onClick={() => {
              setChecked(true)
              toast('checked')
            }}
          >
            ✓ Looks right – mark as checked
          </button>
        </section>
      )}

      <section className="card">
        <h2 className="form-section">Needed for an estimate</h2>
        <div className="form-grid">
          {requiredFields.map((f) => (
            <Field key={f.label} f={f} manual={manual} checked={checked} />
          ))}
        </div>
        <hr className="form-divider" />
        <h2 className="form-section">Optional – makes the range narrower</h2>
        <div className="form-grid form-grid-4">
          {optionalFields.map((f) => (
            <Field key={f.label} f={f} manual={manual} checked={checked} />
          ))}
        </div>
        {!manual && (
          <p className="muted" style={{ marginTop: '1rem' }}>
            Accident-free: yes (found in the ad). Read by our AI model and checked against the ad text.
          </p>
        )}
        {variant === 'buyer' && (
          <>
            <p className="muted">Changes you make here update the price on the next screen.</p>
            <p style={{ marginTop: '0.75rem' }}>
              <ReportLink label="Something read wrongly? Report a wrong value" />
            </p>
          </>
        )}
      </section>
    </>
  )
}

export function ReportLink({ label, className = 'link-btn small' }: { label: string; className?: string }) {
  const toast = useToast()
  return (
    <button type="button" className={className} onClick={() => toast('reported')}>
      {label}
    </button>
  )
}
