import type { Assumptions } from '../../domain/assumptions'
import { IMPORT_COUNTRIES, type ImportCountry } from '../../domain/countries'
import { landedCost, type LandedCost, type LandedCostInput } from '../../domain/landedCost'
import { isNewVehicle } from '../../domain/newVehicle'
import { firstRegistration, type Answer } from './CheckProvider'

export const isImportCountry = (code: string): code is ImportCountry => (IMPORT_COUNTRIES as readonly string[]).includes(code)

/** Everything the landed cost needs about the car, for a private buyer. `priceEur` is chosen by the caller. */
export function privateInput(a: Answer, country: ImportCountry, priceEur: number, assumptions: Assumptions, today = new Date()): LandedCostInput {
  return {
    priceEur,
    priceIncludesVat: a.priceIncludesVat,
    country,
    isNew: isNewVehicle(a.request.mileage_km, firstRegistration(a), today),
    persona: 'private',
    dealerScheme: 'margin',
    transportOnInvoice: false,
    assumptions,
  }
}

export function privateCost(a: Answer, country: ImportCountry, priceEur: number, assumptions: Assumptions, today = new Date()): LandedCost {
  return landedCost(privateInput(a, country, priceEur, assumptions, today))
}
