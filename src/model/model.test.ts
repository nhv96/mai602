import Ajv from 'ajv'
import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { parse } from 'yaml'
import { DEFAULT_ASSUMPTIONS } from '../domain/assumptions'
import { IMPORT_COUNTRIES, REFERENCE_COUNTRY } from '../domain/countries'
import { findCars } from '../domain/find'
import { createHttpClient } from './httpClient'
import { mockEstimate } from './mockClient'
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
  const client = (fetchFn: () => Promise<Response>) => createHttpClient('http://model.test/', fetchFn as typeof fetch)

  it('posts the car to /estimate and accepts the model owner example', async () => {
    const fetchFn = vi.fn(async () => Response.json(example))
    const result = await client(fetchFn).estimate(golf)
    expect(result).toEqual({ status: 'ok', estimate: example })
    expect(fetchFn).toHaveBeenCalledWith(
      'http://model.test/estimate',
      expect.objectContaining({ method: 'POST', body: JSON.stringify(golf) }),
    )
  })

  it('turns every problem into "no estimate"', async () => {
    const reason = async (fetchFn: () => Promise<Response>) => {
      const result = await client(fetchFn).estimate(golf)
      return result.status === 'no_estimate' && result.reason
    }
    expect(await reason(async () => Promise.reject(new Error('offline')))).toBe('unreachable')
    expect(await reason(async () => new Response('', { status: 500 }))).toBe('service_error')
    expect(await reason(async () => Response.json({ ...example, currency: 'SEK' }))).toBe('invalid_response')
    expect(await reason(async () => new Response('not json'))).toBe('invalid_response')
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
