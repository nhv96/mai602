import { IMPORT_COUNTRIES, REFERENCE_COUNTRY } from '../domain/countries'
import { CATALOG } from './catalog'
import { mockEstimate } from './mockClient'
import type { CarSpec, Estimate } from './types'

/**
 * Prices computed in advance for "Find cars", because the model prices one car
 * per call. The model owner delivers this as public/price-table.json.
 */
export interface PriceTable {
  entries: { car: CarSpec; estimates: Partial<Record<string, Estimate>> }[]
}

const YEARS = [2018, 2020, 2022]
const MILEAGES = [40000, 100000]

export function buildMockPriceTable(): PriceTable {
  const entries = CATALOG.flatMap(({ make, model_group, fuel, transmission, power_hp }) =>
    YEARS.flatMap((reg_year) =>
      MILEAGES.map((mileage_km) => {
        const car: CarSpec = { make, model_group, reg_year, mileage_km, fuel, transmission, power_hp }
        const estimates: PriceTable['entries'][number]['estimates'] = {}
        for (const seller_country of [...IMPORT_COUNTRIES, REFERENCE_COUNTRY]) {
          const result = mockEstimate({ ...car, seller_country })
          if (result.status === 'ok') estimates[seller_country] = result.estimate
        }
        return { car, estimates }
      }),
    ),
  )
  return { entries }
}

/** Returns null when the real model is used and no table file exists yet. */
export async function loadPriceTable(source: 'mock' | 'model'): Promise<PriceTable | null> {
  if (source === 'mock') return buildMockPriceTable()
  try {
    const response = await fetch('/price-table.json')
    const body = (await response.json()) as PriceTable
    return Array.isArray(body?.entries) ? body : null
  } catch {
    return null
  }
}
