import { describe, expect, it } from 'vitest'
import { DEFAULT_ASSUMPTIONS } from '../../domain/assumptions'
import { mockEstimate } from '../../model/mockClient'
import type { EstimateRequest } from '../../model/types'
import type { Answer } from './CheckProvider'
import { isImportCountry, privateCost } from './buyerCost'

const request: EstimateRequest = { make: 'volkswagen', model_group: 'golf', reg_year: 2020, mileage_km: 60000, seller_country: 'DE' }
const answer = (change: Partial<Answer> = {}): Answer => ({
  request,
  askingEur: 10000,
  priceIncludesVat: true,
  regMonth: 5,
  result: mockEstimate(request),
  ...change,
})
const today = new Date(2026, 11, 3)

describe('private cost for the buyer screens', () => {
  it('matches the worked example: used car from Germany', () => {
    expect(privateCost(answer(), 'DE', 10000, DEFAULT_ASSUMPTIONS, today).totalSek).toBeCloseTo(122889, 2)
  })

  it('adds Swedish VAT when the car counts as new (under 6,000 km)', () => {
    const cost = privateCost(answer({ request: { ...request, mileage_km: 3000 } }), 'DE', 10000, DEFAULT_ASSUMPTIONS, today)
    expect(cost.vatCase).toBe('privateNew')
  })

  it('adds duty and import VAT for Switzerland', () => {
    const cost = privateCost(answer(), 'CH', 10000, DEFAULT_ASSUMPTIONS, today)
    expect(cost.vatCase).toBe('privateNonEu')
    expect(cost.totalSek).toBeCloseTo(173398.38, 1)
  })

  it('uses the user\'s own transport quote', () => {
    const own = { ...DEFAULT_ASSUMPTIONS, transportSek: { ...DEFAULT_ASSUMPTIONS.transportSek, DE: 5000 } }
    expect(privateCost(answer(), 'DE', 10000, own, today).totalSek).toBeCloseTo(119889, 2)
  })

  it('knows the 8 import countries and not Sweden', () => {
    expect(isImportCountry('DE')).toBe(true)
    expect(isImportCountry('SE')).toBe(false)
  })
})
