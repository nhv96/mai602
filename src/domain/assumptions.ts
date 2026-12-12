import type { ImportCountry } from './countries'

/** Every number used for the landed cost. All of them are editable by the user. */
export interface Assumptions {
  sekPerEur: number
  originCheckSek: number
  platesSek: number
  inspectionSek: number
  swedishVatPct: number
  dutyPct: number
  transportSek: Record<ImportCountry, number>
  /** VAT of the seller's country. CH is not used in any calculation today. */
  sellerVatPct: Record<ImportCountry, number>
}

// Sources and status of each value: docs/design-spec.md, section 6.4.
// Transport and inspection are invented example values.
export const DEFAULT_ASSUMPTIONS: Assumptions = {
  sekPerEur: 11.2025,
  originCheckSek: 1240,
  platesSek: 124,
  inspectionSek: 1500,
  swedishVatPct: 25,
  dutyPct: 10,
  transportSek: {
    DE: 8000,
    NL: 9000,
    BE: 9000,
    AT: 11000,
    FR: 11000,
    CH: 12000,
    IT: 13000,
    ES: 15000,
  },
  sellerVatPct: { DE: 19, AT: 20, FR: 20, BE: 21, ES: 21, NL: 21, IT: 22, CH: 8.1 },
}
