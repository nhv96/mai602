import { isTransparent } from '../variant'
import { useState, type ReactNode } from 'react'
import { useOptions } from '../model/ModelProvider'
import { needsFirstRegistration } from '../domain/newVehicle'
import { toRequest, type AdNotes, type Draft } from '../pages/buyer/CheckProvider'
import { ReportLink } from './DetailsForm'
import { capitalize, countryName } from './format'

type Key = keyof Draft

// Notes from the model name its own fields; this maps them to the form's fields.
const MISSING_KEY: Record<string, Key> = {
  make: 'make',
  model_group: 'model_group',
  reg_year: 'reg_year',
  mileage_km: 'mileage_km',
  seller_country: 'seller_country',
  fuel: 'fuel',
  transmission: 'transmission',
  power_hp: 'power_hp',
  asking_price: 'asking_price',
}

/**
 * The car details form, shared by the private buyer and the dealer.
 * `notes` are what the ad reader found (what to check, what is missing); `manual` hides them.
 */
export function CarForm({
  draft,
  setDraft,
  notes,
  manual = false,
}: {
  draft: Draft
  setDraft(draft: Draft): void
  notes: AdNotes
  manual?: boolean
}) {
  const transparent = isTransparent()
  const options = useOptions()
  const [confirmed, setConfirmed] = useState<Set<Key>>(new Set())
  const request = toRequest(draft)
  const askMonth = request !== null && needsFirstRegistration(request.mileage_km, request.reg_year, new Date())
  const missing = new Set(manual ? [] : notes.missing.map((m) => MISSING_KEY[m]).filter(Boolean))
  const set = (key: Key) => (value: string) => {
    setDraft({ ...draft, [key]: value })
    setConfirmed((c) => new Set(c).add(key))
  }
  const hint = (key: Key, text: string) => (missing.has(key) && !confirmed.has(key) ? 'Not found in the ad – please fill in' : text)
  const warn = (key: Key) => missing.has(key) && !confirmed.has(key)

  const optionList = (values: string[] | undefined, labels?: (v: string) => string) =>
    (values ?? []).map((v) => (
      <option key={v} value={v}>
        {labels ? labels(v) : capitalize(v)}
      </option>
    ))

  return (
    <>
      {!manual && notes.check.length > 0 && (
        <section className="notice notice-warn" style={{ marginBottom: '1.1rem' }}>
          <strong>Please check what we read</strong>
          <ul style={{ paddingLeft: '1.1rem' }}>
            {notes.check.map((n) => (
              <li key={n} style={{ listStyle: 'disc' }}>{n}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="card">
        <h2 className="form-section">Needed for an estimate</h2>
        <div className="form-grid">
          <Field label="Brand" required warn={warn('make')} note={hint('make', 'Type to search the brands we know')}>
            {(id) => (
              <>
                <input id={id} className="input" list="makes" value={draft.make} onChange={(e) => set('make')(e.target.value)} />
                <datalist id="makes">{optionList(options?.make)}</datalist>
              </>
            )}
          </Field>
          <Field label="Model" required warn={warn('model_group')} note={hint('model_group', 'Type to search, e.g. golf')}>
            {(id) => (
              <>
                <input id={id} className="input" list="models" value={draft.model_group} onChange={(e) => set('model_group')(e.target.value)} />
                <datalist id="models">{optionList(options?.model_group)}</datalist>
              </>
            )}
          </Field>
          <Field label="First registration (year)" required warn={warn('reg_year')} note={hint('reg_year', transparent ? 'Our data covers 2016–2026' : '')}>
            {(id) => <input id={id} className="input" inputMode="numeric" value={draft.reg_year} onChange={(e) => set('reg_year')(e.target.value)} />}
          </Field>
          <Field label="Mileage" required unit="km" warn={warn('mileage_km')} note={hint('mileage_km', '')}>
            {(id) => <input id={id} className="input" inputMode="numeric" value={draft.mileage_km} onChange={(e) => set('mileage_km')(e.target.value)} />}
          </Field>
          <Field label="Country" required warn={warn('seller_country')} note={hint('seller_country', 'Where the car is for sale')}>
            {(id) => (
              <select id={id} className="input" value={draft.seller_country} onChange={(e) => set('seller_country')(e.target.value)}>
                <option value="">Choose…</option>
                {optionList(options?.seller_country, countryName)}
              </select>
            )}
          </Field>
          <Field label="Asking price" unit="€" warn={warn('asking_price')} note={hint('asking_price', 'Needed to judge the deal')}>
            {(id) => <input id={id} className="input" inputMode="numeric" value={draft.asking_price} onChange={(e) => set('asking_price')(e.target.value)} />}
          </Field>
          <Field label="Price includes VAT?" note="Needed for the cost to Sweden">
            {(id) => (
              <select id={id} className="input" value={draft.price_includes_vat} onChange={(e) => set('price_includes_vat')(e.target.value)}>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            )}
          </Field>
          {askMonth && (
            <Field label="First registration month" note="Decides whether Swedish VAT applies (a car under 6 months old counts as new)">
              {(id) => (
                <select id={id} className="input" value={draft.reg_month} onChange={(e) => set('reg_month')(e.target.value)}>
                  <option value="">Not known</option>
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i} value={i + 1}>{i + 1}</option>
                  ))}
                </select>
              )}
            </Field>
          )}
        </div>
        <hr className="form-divider" />
        <h2 className="form-section">{transparent ? 'Optional – makes the range narrower' : 'Optional'}</h2>
        <div className="form-grid form-grid-4">
          <Field label="Power" unit="hp" warn={warn('power_hp')} note={hint('power_hp', '')}>
            {(id) => <input id={id} className="input" inputMode="numeric" value={draft.power_hp} onChange={(e) => set('power_hp')(e.target.value)} />}
          </Field>
          <Field label="Fuel" warn={warn('fuel')} note={hint('fuel', '')}>
            {(id) => (
              <select id={id} className="input" value={draft.fuel} onChange={(e) => set('fuel')(e.target.value)}>
                <option value="">Not known</option>
                {optionList(options?.fuel)}
              </select>
            )}
          </Field>
          <Field label="Gearbox" warn={warn('transmission')} note={hint('transmission', '')}>
            {(id) => (
              <select id={id} className="input" value={draft.transmission} onChange={(e) => set('transmission')(e.target.value)}>
                <option value="">Not known</option>
                {optionList(options?.transmission)}
              </select>
            )}
          </Field>
        </div>
        <p className="muted" style={{ marginTop: '1rem' }}>Changes you make here update the price on the next screen.</p>
        <p style={{ marginTop: '0.75rem' }}>
          <ReportLink label="Something read wrongly? Report a wrong value" />
        </p>
      </section>

    </>
  )
}

function Field({
  label,
  required,
  unit,
  note,
  warn,
  children,
}: {
  label: string
  required?: boolean
  unit?: string
  note: string
  warn?: boolean
  children: (id: string) => ReactNode
}) {
  const id = `f-${label.replace(/\W+/g, '-').toLowerCase()}`
  return (
    <div className={warn ? 'field-warn' : ''}>
      <label className="label" htmlFor={id}>
        {label}
        {required ? ' *' : ''}
      </label>
      <div className="input-wrap">
        {children(id)}
        {unit && <span className="unit">{unit}</span>}
      </div>
      {note && <p className="field-note">{note}</p>}
    </div>
  )
}
