import { findModel } from './catalog'
import type { Confidence, EstimateRequest, EstimateResult, ModelClient } from './types'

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
const FUEL_FACTOR: Record<EstimateRequest['fuel'], number> = {
  petrol: 1,
  diesel: 0.97,
  hybrid_petrol: 1.05,
  hybrid_diesel: 1.04,
  plugin_hybrid_petrol: 1.1,
  plugin_hybrid_diesel: 1.09,
  electric: 1.06,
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
  const gearFactor = transmission === 'automatic' ? 1.05 : 0.94
  const noise = 1 + ((hash(`${make}|${model_group}|${seller_country}`) % 41) - 20) / 1000
  const mid =
    known.mockNewPriceEur *
    ageFactor *
    Math.exp(-0.0000028 * mileage_km) *
    (power_hp / known.power_hp) ** 0.35 *
    FUEL_FACTOR[fuel] *
    gearFactor *
    countryFactor *
    noise

  const sweden = seller_country === 'SE'
  const confidence: Confidence =
    sweden || age > 12 ? 'low' : seller_country === 'DE' && POPULAR.includes(model_group) ? 'high' : 'mid'
  const spread = { low: 0.22, mid: 0.16, high: 0.12 }[confidence]
  const listings = { low: 12, mid: 600, high: 8000 }[confidence] + (hash(JSON.stringify(request)) % 40)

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
        { feature: 'Gearbox', value: transmission, effect_percent: percent(gearFactor) },
        { feature: 'Country', value: seller_country, effect_percent: percent(countryFactor) },
      ],
      explanation_baseline: 'compared with an average car in the data',
    },
  }
}

interface MockOptions {
  delayMs?: number
  forceError?: () => boolean
}

export function createMockClient({ delayMs = 150, forceError = () => false }: MockOptions = {}): ModelClient {
  return {
    source: 'mock',
    async estimate(request) {
      if (delayMs) await new Promise((resolve) => setTimeout(resolve, delayMs))
      return forceError() ? { status: 'no_estimate', reason: 'service_error' } : mockEstimate(request)
    },
  }
}
