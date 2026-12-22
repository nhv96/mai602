import Ajv from 'ajv'
import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { parse } from 'yaml'
import { DEFAULT_ASSUMPTIONS } from '../domain/assumptions'
import { IMPORT_COUNTRIES, REFERENCE_COUNTRY } from '../domain/countries'
import { findCars } from '../domain/find'
import { createHttpClient } from './httpClient'
import { createMockClient, mockEstimate } from './mockClient'
import { buildMockPriceTable } from './priceTable'
import type { EstimateRequest } from './types'
import { isEstimate } from './validate'

const contract = parse(readFileSync('docs/model-api.yaml', 'utf8'))
const ajv = new Ajv({ strict: false })
const matchesRequest = ajv.compile(contract.components.schemas.EstimateRequest)
const matchesResponse = ajv.compile(contract.components.schemas.Estimate)
const example = contract.paths['/estimate'].post.responses['200'].content['application/json'].example

const golf: EstimateRequest = {
  make: 'volkswagen',
  model_group: 'golf',
  reg_year: 2020,
  mileage_km: 60000,
  fuel: 'petrol',
  transmission: 'automatic',
  power_hp: 150,
  seller_country: 'DE',
}

function mid(change: Partial<EstimateRequest>) {
  const result = mockEstimate({ ...golf, ...change })
  if (result.status !== 'ok') throw new Error(result.reason)
  return result.estimate.mid
}

describe('mock model', () => {
  it('answers in the contract format for every country', () => {
    expect(matchesRequest(golf)).toBe(true)
    for (const seller_country of [...IMPORT_COUNTRIES, REFERENCE_COUNTRY]) {
      const result = mockEstimate({ ...golf, seller_country })
      expect(result.status).toBe('ok')
      if (result.status === 'ok') {
        expect(matchesResponse(result.estimate)).toBe(true)
        expect(isEstimate(result.estimate)).toBe(true)
      }
    }
  })

  it('is deterministic and moves in a sensible direction', () => {
    expect(mockEstimate(golf)).toEqual(mockEstimate(golf))
    expect(mid({ mileage_km: 150000 })).toBeLessThan(mid({}))
    expect(mid({ reg_year: 2022 })).toBeGreaterThan(mid({}))
  })

  it('has low confidence in Sweden and no estimate for old or unknown cars', () => {
    const sweden = mockEstimate({ ...golf, seller_country: 'SE' })
    expect(sweden.status === 'ok' && sweden.estimate.confidence).toBe('low')
    expect(mockEstimate({ ...golf, reg_year: 2000 })).toEqual({ status: 'no_estimate', reason: 'not_enough_data' })
    expect(mockEstimate({ ...golf, model_group: 'beetle' })).toEqual({ status: 'no_estimate', reason: 'unknown_car' })
  })
})

describe('HTTP client', () => {
  const client = (fetchFn: (url: string) => Promise<Response>) => createHttpClient('http://model.test/', fetchFn as typeof fetch)

  // Answers /options like the model and /estimate with the owner's example.
  const service = (estimate: () => Promise<Response> = async () => Response.json(example)) =>
    vi.fn(async (url: string) =>
      url.endsWith('/options')
        ? Response.json({ make: ['volkswagen'], model_group: ['golf', 'other'], seller_country: ['DE', 'NL'] })
        : estimate(),
    )

  it('posts the car to /estimate and accepts the model owner example', async () => {
    const fetchFn = service()
    const result = await client(fetchFn).estimate(golf)
    expect(result).toEqual({ status: 'ok', estimate: example })
    expect(fetchFn).toHaveBeenCalledWith(
      'http://model.test/estimate',
      expect.objectContaining({ method: 'POST', body: JSON.stringify(golf) }),
    )
  })

  it('turns every problem into "no estimate"', async () => {
    const reason = async (estimate: () => Promise<Response>, car = golf) => {
      const result = await client(service(estimate)).estimate(car)
      return result.status === 'no_estimate' && result.reason
    }
    expect(await reason(async () => Promise.reject(new Error('offline')))).toBe('unreachable')
    expect(await reason(async () => new Response('', { status: 500 }))).toBe('service_error')
    expect(await reason(async () => Response.json({ ...example, currency: 'SEK' }))).toBe('invalid_response')
    expect(await reason(async () => new Response('not json'))).toBe('invalid_response')
  })

  it('accepts an explanation detail that was not given (value null)', async () => {
    const withNull = { ...example, explanation: [{ feature: 'Fuel', value: null, effect_percent: -2.1 }] }
    expect(isEstimate(withNull)).toBe(true)
    expect(matchesResponse(withNull)).toBe(true)
  })

  it('says "no estimate" for cars outside the model data, without asking for a price', async () => {
    const fetchFn = service()
    const c = client(fetchFn)
    expect(await c.estimate({ ...golf, model_group: 'beetle' })).toEqual({ status: 'no_estimate', reason: 'unknown_car' })
    expect(await c.estimate({ ...golf, model_group: 'other' })).toEqual({ status: 'no_estimate', reason: 'unknown_car' })
    expect(await c.estimate({ ...golf, reg_year: 2014 })).toEqual({ status: 'no_estimate', reason: 'not_enough_data' })
    expect(await c.estimate({ ...golf, seller_country: 'PL' })).toEqual({ status: 'no_estimate', reason: 'not_enough_data' })
    expect(fetchFn.mock.calls.filter(([url]) => url.endsWith('/estimate'))).toHaveLength(0)
    expect(fetchFn.mock.calls.filter(([url]) => url.endsWith('/options'))).toHaveLength(1) // loaded once
  })

  it('shares one request when the same ad is read twice at once', async () => {
    const ad = { car: { make: 'volkswagen' }, check: [], missing: [], method: 'llm' }
    const fetchFn = vi.fn(async () => Response.json(ad))
    const c = client(fetchFn)
    const [a, b] = await Promise.all([c.extractAd('same ad'), c.extractAd('same ad')])
    expect(a).toEqual(b)
    expect(fetchFn).toHaveBeenCalledTimes(1)
    await c.extractAd('same ad') // after it finished, a new request starts
    expect(fetchFn).toHaveBeenCalledTimes(2)
  })
})

describe('compare', () => {
  it('mock: one price per import country, cheapest first, no Sweden', async () => {
    const rows = await createMockClient({ delayMs: 0 }).compare(golf)
    expect(rows?.map((r) => r.country).sort()).toEqual([...IMPORT_COUNTRIES].sort())
    expect(rows?.map((r) => r.mid)).toEqual([...(rows ?? [])].map((r) => r.mid).sort((a, b) => a - b))
  })

  it('http: posts the car to /compare, and gives null for a bad answer', async () => {
    const row = { country: 'DE', low: 1, mid: 2, high: 3, currency: 'EUR', confidence: 'high', confidence_reason: 'x' }
    const ok = vi.fn(async () => Response.json([row]))
    expect(await createHttpClient('http://model.test', ok as unknown as typeof fetch).compare(golf)).toEqual([row])
    expect(ok).toHaveBeenCalledWith('http://model.test/compare', expect.objectContaining({ body: JSON.stringify({ car: golf }) }))
    const bad = async () => Response.json([{ country: 'DE' }])
    expect(await createHttpClient('http://model.test', bad as unknown as typeof fetch).compare(golf)).toBeNull()
  })
})

describe('find cars', () => {
  const context = { persona: 'private' as const, dealerScheme: 'margin' as const, assumptions: DEFAULT_ASSUMPTIONS, today: new Date(2026, 11, 3) }

  it('respects filters and budget, largest saving first', () => {
    const results = findCars(buildMockPriceTable(), { countries: ['DE', 'NL'], budgetSek: 250000, make: 'volvo' }, context)
    expect(results.length).toBeGreaterThan(0)
    for (const r of results) {
      expect(r.car.make).toBe('volvo')
      expect(['DE', 'NL']).toContain(r.country)
      expect(r.cost.totalSek).toBeLessThanOrEqual(250000)
    }
    const savings = results.map((r) => r.savingSek!)
    expect(savings).toEqual([...savings].sort((a, b) => b - a))
  })
})
