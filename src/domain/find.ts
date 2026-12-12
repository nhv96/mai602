import type { PriceTable } from '../model/priceTable'
import type { CarSpec, Estimate, Fuel, Transmission } from '../model/types'
import type { Assumptions } from './assumptions'
import { IMPORT_COUNTRIES, REFERENCE_COUNTRY, type ImportCountry } from './countries'
import { dealerMargin, landedCost, type DealerVatScheme, type LandedCost, type Persona } from './landedCost'
import { isNewVehicle } from './newVehicle'

export interface FindFilters {
  countries: ImportCountry[]
  budgetSek?: number
  make?: string
  model_group?: string
  yearMin?: number
  yearMax?: number
  mileageMaxKm?: number
  fuel?: Fuel
  transmission?: Transmission
}

export interface FindContext {
  persona: Persona
  dealerScheme: DealerVatScheme
  assumptions: Assumptions
  today: Date
}

export interface Suggestion {
  car: CarSpec
  country: ImportCountry
  estimate: Estimate
  cost: LandedCost
  sweden?: Estimate
  swedishSek?: number
  /** Swedish price minus landed cost. */
  savingSek?: number
  marginSek?: number
}

function matches(car: CarSpec, f: FindFilters): boolean {
  return (
    (!f.make || car.make === f.make) &&
    (!f.model_group || car.model_group === f.model_group) &&
    (!f.yearMin || car.reg_year >= f.yearMin) &&
    (!f.yearMax || car.reg_year <= f.yearMax) &&
    (!f.mileageMaxKm || car.mileage_km <= f.mileageMaxKm) &&
    (!f.fuel || car.fuel === f.fuel) &&
    (!f.transmission || car.transmission === f.transmission)
  )
}

/** One suggestion per car: its cheapest chosen country. Largest saving first. */
export function findCars(table: PriceTable, filters: FindFilters, context: FindContext): Suggestion[] {
  const { persona, dealerScheme, assumptions, today } = context
  const countries = IMPORT_COUNTRIES.filter((c) => filters.countries.includes(c))

  const suggestions = table.entries.flatMap(({ car, estimates }): Suggestion[] => {
    if (!matches(car, filters)) return []
    const options = countries.flatMap((country) => {
      const estimate = estimates[country]
      if (!estimate) return []
      const cost = landedCost({
        priceEur: estimate.mid,
        priceIncludesVat: true,
        country,
        isNew: isNewVehicle(car.mileage_km, undefined, today),
        persona,
        dealerScheme,
        transportOnInvoice: false,
        assumptions,
      })
      return [{ country, estimate, cost }]
    })
    if (!options.length) return []
    const best = options.reduce((a, b) => (b.cost.totalSek < a.cost.totalSek ? b : a))
    if (filters.budgetSek && best.cost.totalSek > filters.budgetSek) return []

    const sweden = estimates[REFERENCE_COUNTRY]
    if (!sweden) return [{ car, ...best }]
    const swedishSek = sweden.mid * assumptions.sekPerEur
    return [
      {
        car,
        ...best,
        sweden,
        swedishSek,
        savingSek: swedishSek - best.cost.totalSek,
        marginSek: dealerMargin(swedishSek, best.cost, assumptions.swedishVatPct),
      },
    ]
  })

  const key = (s: Suggestion) => (persona === 'dealer' ? s.marginSek : s.savingSek) ?? -Infinity
  return suggestions.sort((a, b) => key(b) - key(a))
}
