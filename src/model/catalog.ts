import type { Fuel, Transmission } from './types'

export interface CatalogModel {
  make: string
  model_group: string
  label: string
  /** Typical values, used to build the price table for "Find cars". */
  fuel: Fuel
  transmission: Transmission
  power_hp: number
  /** Rough price of a new car. Used by the mock only. */
  mockNewPriceEur: number
}

const car = (
  make: string,
  model_group: string,
  label: string,
  power_hp: number,
  mockNewPriceEur: number,
  fuel: Fuel = 'petrol',
  transmission: Transmission = 'automatic',
): CatalogModel => ({ make, model_group, label, power_hp, mockNewPriceEur, fuel, transmission })

// A short list for now (design spec, section 9). Add rows to offer more cars.
export const CATALOG: CatalogModel[] = [
  car('volkswagen', 'golf', 'Volkswagen Golf', 150, 30000),
  car('volkswagen', 'passat', 'Volkswagen Passat', 150, 38000, 'diesel'),
  car('volkswagen', 'tiguan', 'Volkswagen Tiguan', 150, 37000),
  car('volvo', 'v60', 'Volvo V60', 190, 45000, 'diesel'),
  car('volvo', 'v90', 'Volvo V90', 197, 55000, 'diesel'),
  car('volvo', 'xc60', 'Volvo XC60', 197, 55000, 'diesel'),
  car('audi', 'a4', 'Audi A4', 163, 42000, 'diesel'),
  car('audi', 'a6', 'Audi A6', 204, 55000, 'diesel'),
  car('audi', 'q5', 'Audi Q5', 204, 55000, 'diesel'),
  car('bmw', 'x3', 'BMW X3', 190, 57000, 'diesel'),
  car('toyota', 'corolla', 'Toyota Corolla', 122, 28000, 'hybrid_petrol'),
  car('toyota', 'rav4', 'Toyota RAV4', 218, 40000, 'hybrid_petrol'),
  car('tesla', 'model 3', 'Tesla Model 3', 283, 45000, 'electric'),
]

export const FUELS: Fuel[] = [
  'petrol',
  'diesel',
  'hybrid_petrol',
  'hybrid_diesel',
  'plugin_hybrid_petrol',
  'plugin_hybrid_diesel',
  'electric',
  'other',
]
export const TRANSMISSIONS: Transmission[] = ['automatic', 'manual']

export const MAKES = [...new Set(CATALOG.map((c) => c.make))]

export const findModel = (make: string, model_group: string) =>
  CATALOG.find((c) => c.make === make && c.model_group === model_group)

export const carLabel = (make: string, model_group: string) =>
  findModel(make, model_group)?.label ?? `${make} ${model_group}`

export const makeLabel = (make: string) => carLabel(make, CATALOG.find((c) => c.make === make)?.model_group ?? '').split(' ')[0]
