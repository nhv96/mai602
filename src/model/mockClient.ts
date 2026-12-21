import { FUELS, MAKES, CATALOG, TRANSMISSIONS, findModel } from './catalog'
import { IMPORT_COUNTRIES } from '../domain/countries'
import type { Confidence, EstimateRequest, CountryPrice, ExtractedAd, Fuel, EstimateResult, ModelClient, Options } from './types'

// A stand-in for the real model. All numbers are invented. The same input always
// gives the same answer; more mileage lowers and a newer year raises the price.

const SNAPSHOT_YEAR = 2026
const OLDEST_YEAR = 2005
const AVERAGE_AGE = 8
const POPULAR = ['golf', 'passat', 'v60', 'a4', 'corolla']
const COUNTRY_FACTOR: Record<string, number> = {
  DE: 0.97,
  NL: 1.05,
  IT: 0.95,
  AT: 1.02,
  ES: 0.96,
  BE: 0.99,
  CH: 1.09,
  FR: 1.01,
  SE: 1.12,
}
const FUEL_FACTOR: Record<Fuel, number> = {
  petrol: 1,
  diesel: 0.97,
  hybrid: 1.05,
  'plug-in hybrid': 1.1,
  electric: 1.06,
  gas: 0.95,
  other: 0.93,
}

/** Small stable number from a text (FNV-1a). */
function hash(text: string): number {
  let h = 2166136261
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return h >>> 0
}

const percent = (factor: number) => Math.round((factor - 1) * 1000) / 10
const round10 = (value: number) => Math.round(value / 10) * 10

export function mockEstimate(request: EstimateRequest): EstimateResult {
  const { make, model_group, reg_year, mileage_km, fuel, transmission, power_hp, seller_country } = request
  const known = findModel(make, model_group)
  const countryFactor = COUNTRY_FACTOR[seller_country]
  if (!known || !countryFactor) return { status: 'no_estimate', reason: 'unknown_car' }
  if (reg_year < OLDEST_YEAR) return { status: 'no_estimate', reason: 'not_enough_data' }

  const age = Math.max(0, SNAPSHOT_YEAR - reg_year)
  const ageFactor = 0.89 ** age
  const gearFactor = transmission === 'manual' ? 0.94 : 1.05
  const noise = 1 + ((hash(`${make}|${model_group}|${seller_country}`) % 41) - 20) / 1000
  const mid =
    known.mockNewPriceEur *
    ageFactor *
    Math.exp(-0.0000028 * mileage_km) *
    ((power_hp ?? known.power_hp) / known.power_hp) ** 0.35 *
    (fuel ? FUEL_FACTOR[fuel] : 1) *
    gearFactor *
    countryFactor *
    noise

  const sweden = seller_country === 'SE'
  const confidence: Confidence =
    sweden || age > 12 ? 'low' : seller_country === 'DE' && POPULAR.includes(model_group) ? 'high' : 'medium'
  const spread = { low: 0.22, medium: 0.16, high: 0.12 }[confidence]
  const listings = { low: 12, medium: 600, high: 8000 }[confidence] + (hash(JSON.stringify(request)) % 40)

  return {
    status: 'ok',
    estimate: {
      low: round10(mid * (1 - spread)),
      mid: round10(mid),
      high: round10(mid * (1 + spread)),
      currency: 'EUR',
      confidence,
      confidence_reason: `based on ${listings.toLocaleString('en-US')} similar-model listings; range is ±${Math.round(spread * 100)}%`,
      // Like the real model today, mileage is not part of the explanation.
      explanation: [
        { feature: 'Age', value: String(age), effect_percent: percent(0.89 ** (age - AVERAGE_AGE)) },
        { feature: 'Model', value: model_group, effect_percent: percent(known.mockNewPriceEur / 42000) },
        ...(transmission ? [{ feature: 'Gearbox', value: transmission, effect_percent: percent(gearFactor) }] : []),
        { feature: 'Country', value: seller_country, effect_percent: percent(countryFactor) },
      ],
      explanation_baseline: 'compared with an average car in the data',
    },
  }
}

/** A rough reader for the demo: finds a known brand and model, a year, a mileage and a price in the text. */
export function mockExtractAd(text: string): ExtractedAd {
  const lower = text.toLowerCase()
  const found = CATALOG.find((c) => lower.includes(c.make) && lower.includes(c.model_group))
  const year = /\b(20[0-3]\d)\b/.exec(text)?.[1]
  const km = /([\d.' ]{3,9})\s*km\b/i.exec(text)?.[1]?.replace(/\D/g, '')
  const price = /([\d.' ]{4,9})\s*€|€\s*([\d.' ]{4,9})/.exec(text)
  const priceValue = Number((price?.[1] ?? price?.[2] ?? '').replace(/\D/g, ''))
  const car: ExtractedAd['car'] = {
    make: found?.make ?? '',
    model_group: found?.model_group ?? '',
    ...(year ? { reg_year: Number(year) } : {}),
    ...(km ? { mileage_km: Number(km) } : {}),
  }
  const missing = (['make', 'model_group', 'reg_year', 'mileage_km', 'seller_country'] as const).filter((k) => !car[k])
  return {
    car,
    asking_price: priceValue || null,
    check: ['all fields (demo reader, please check them)'],
    missing,
    method: 'mock',
  }
}

interface MockOptions {
  delayMs?: number
  forceError?: () => boolean
}

export function createMockClient({ delayMs = 150, forceError = () => false }: MockOptions = {}): ModelClient {
  return {
    source: 'mock',
    async similar() {
      return []
    },
    async compare(car) {
      const rows: CountryPrice[] = []
      for (const seller_country of IMPORT_COUNTRIES) {
        const result = mockEstimate({ ...(car as EstimateRequest), seller_country })
        if (result.status === 'ok') {
          const { explanation: _explanation, explanation_baseline: _baseline, ...price } = result.estimate
          rows.push({ country: seller_country, ...price })
        }
      }
      return rows.sort((a, b) => a.mid - b.mid)
    },
    async extractAd(text) {
      return mockExtractAd(text)
    },
    async options(): Promise<Options> {
      return {
        make: MAKES,
        model_group: CATALOG.map((c) => c.model_group),
        fuel: FUELS,
        transmission: TRANSMISSIONS,
        seller_country: [...IMPORT_COUNTRIES],
      }
    },
    async estimate(request) {
      if (delayMs) await new Promise((resolve) => setTimeout(resolve, delayMs))
      return forceError() ? { status: 'no_estimate', reason: 'service_error' } : mockEstimate(request)
    },
  }
}
