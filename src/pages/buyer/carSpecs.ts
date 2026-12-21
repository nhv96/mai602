import type { EstimateRequest } from '../../model/types'
import { capitalize, countryName, eur, km } from '../../ui/format'

/** The spec lines of the "Your car" card for a car the user entered. */
export function specsOf(r: EstimateRequest, askingEur: number | null): [string, string][] {
  return [
    ['Brand', capitalize(r.make)],
    ['Model', capitalize(r.model_group)],
    ['First registration', String(r.reg_year)],
    ['Mileage', km(r.mileage_km)],
    ...(r.power_hp ? [['Power', `${r.power_hp} hp`] as [string, string]] : []),
    ...(r.fuel ? [['Fuel', capitalize(r.fuel)] as [string, string]] : []),
    ...(r.transmission ? [['Gearbox', capitalize(r.transmission)] as [string, string]] : []),
    ['Country', countryName(r.seller_country)],
    ...(askingEur ? [['Asking price', eur(askingEur)] as [string, string]] : []),
  ]
}
