import { useState } from 'react'
import { DEFAULT_ASSUMPTIONS, type Assumptions } from '../../domain/assumptions'
import type { ImportCountry } from '../../domain/countries'
import type { CostLineKey, LandedCost } from '../../domain/landedCost'
import type { VatCase } from '../../domain/landedCost'
import { countryName, sek } from '../../ui/format'
import { useCheck } from './CheckProvider'

export const LABELS: Record<CostLineKey, string> = {
  carPrice: 'Car price',
  transport: 'Transport',
  duty: 'Customs duty',
  vat: 'Swedish VAT',
  originCheck: 'Origin check (ursprungskontroll)',
  plates: 'Registration and plates',
  inspection: 'Registration inspection (registreringsbesiktning)',
}

export const VAT_NOTES: Record<VatCase, string> = {
  privateUsed: 'No VAT: bought within the EU, used car (older than 6 months and over 6 000 km)',
  privateNew: 'The car counts as new (up to 6 months or 6 000 km): 25% Swedish VAT on the price without the seller\'s VAT',
  privateNonEu: '25% Swedish import VAT on price + transport + duty (unverified)',
  dealerMargin: '',
  dealerDeductible: '',
  dealerNonEu: '',
}

/** The values the user can change, and how to change them. */
const EDITABLE: Partial<Record<CostLineKey, (a: Assumptions, country: keyof Assumptions['transportSek'], sek: number) => Assumptions>> = {
  transport: (a, c, v) => ({ ...a, transportSek: { ...a.transportSek, [c]: v } }),
  originCheck: (a, _c, v) => ({ ...a, originCheckSek: v }),
  plates: (a, _c, v) => ({ ...a, platesSek: v }),
  inspection: (a, _c, v) => ({ ...a, inspectionSek: v }),
}

/**
 * The lines of a landed cost. Transport, origin check, plates and inspection can be edited
 * (kept in the browser); `note` gives the small text under each line.
 */
export function CostLines({
  cost,
  country,
  note,
  zeroVatNote,
}: {
  cost: LandedCost
  country: ImportCountry
  note(key: CostLineKey): string
  /** Shown as a "0 kr" VAT line when the cost has no VAT line. */
  zeroVatNote?: string
}) {
  const { assumptions, setAssumptions } = useCheck()
  const [editing, setEditing] = useState<CostLineKey | null>(null)
  const [draftValue, setDraftValue] = useState('')
  const ownTransport = assumptions.transportSek[country] !== DEFAULT_ASSUMPTIONS.transportSek[country]

  const startEdit = (key: CostLineKey, amount: number) => {
    setEditing(key)
    setDraftValue(String(Math.round(amount)))
  }
  const save = (key: CostLineKey) => {
    const value = Number(draftValue.replace(/\s/g, ''))
    if (Number.isFinite(value) && value >= 0) setAssumptions(EDITABLE[key]!(assumptions, country, value))
    setEditing(null)
  }

  return (
    <ul className="cost-list">
      {cost.lines.map((l) => (
        <li key={l.key}>
          <div>
            <strong style={{ fontWeight: 500 }}>
              {LABELS[l.key]}
              {l.key === 'transport' ? ` from ${countryName(country)}` : ''}
            </strong>
            <p className="muted">{l.key === 'transport' ? (ownTransport ? `Your own number. The example value was ${sek(DEFAULT_ASSUMPTIONS.transportSek[country])}.` : `Example value for ${countryName(country)} – replace with your own quote`) : note(l.key)}</p>
          </div>
          <span className="cost-amount">
            {editing === l.key ? (
              <>
                <span className="input-wrap" style={{ width: '7rem' }}>
                  <input
                    className="input"
                    aria-label={`${LABELS[l.key]} in kronor`}
                    inputMode="numeric"
                    autoFocus
                    value={draftValue}
                    onChange={(e) => setDraftValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') save(l.key)
                      if (e.key === 'Escape') setEditing(null)
                    }}
                  />
                  <span className="unit">kr</span>
                </span>
                <button type="button" className="link-btn" onClick={() => save(l.key)}>Save</button>
                <button type="button" className="link-btn" onClick={() => setEditing(null)}>Cancel</button>
              </>
            ) : (
              <>
                {l.key === 'transport' && ownTransport && (
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => setAssumptions({ ...assumptions, transportSek: { ...assumptions.transportSek, [country]: DEFAULT_ASSUMPTIONS.transportSek[country] } })}
                  >
                    Reset to our estimate
                  </button>
                )}
                {EDITABLE[l.key] && (
                  <button type="button" className="link-btn" onClick={() => startEdit(l.key, l.amountSek)}>Edit</button>
                )}
                <span className="value">{sek(l.amountSek)}</span>
              </>
            )}
          </span>
        </li>
      ))}
      {zeroVatNote !== undefined && !cost.lines.some((l) => l.key === 'vat') && (
        <li>
          <div>
            <strong style={{ fontWeight: 500 }}>{LABELS.vat}</strong>
            <p className="muted">{zeroVatNote}</p>
          </div>
          <span className="cost-amount"><span className="value">0 kr</span></span>
        </li>
      )}
    </ul>
  )
}
