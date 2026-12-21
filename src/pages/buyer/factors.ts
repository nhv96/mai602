import type { Estimate, EstimateRequest } from '../../model/types'
import { capitalize, countryName, km } from '../../ui/format'

/** One line of "Why this price?" in plain words. */
export function factorLabel(f: Estimate['explanation'][number], request: EstimateRequest): string {
  if (f.value === null) return `${f.feature} not given`
  switch (f.feature) {
    case 'Age':
      return `Registered in ${request.reg_year} (${f.value} years old)`
    case 'Mileage':
      return `Mileage ${km(request.mileage_km)}`
    case 'Engine power':
      return `${f.value} hp`
    case 'Gearbox':
      return `${capitalize(f.value)} gearbox`
    case 'Country':
      return `For sale in ${countryName(f.value)}`
    default:
      return `${f.feature}: ${capitalize(f.value)}`
  }
}
