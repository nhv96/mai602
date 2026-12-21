import { describe, expect, it } from 'vitest'
import { askingEur, EMPTY_DRAFT, toRequest } from './CheckProvider'

const golf = { ...EMPTY_DRAFT, make: ' Volkswagen', model_group: 'Golf', reg_year: '2020', mileage_km: '62 400', seller_country: 'DE' }

describe('form to model request', () => {
  it('needs brand, model, year, mileage and country', () => {
    expect(toRequest(golf)).toEqual({ make: 'volkswagen', model_group: 'golf', reg_year: 2020, mileage_km: 62400, seller_country: 'DE' })
    for (const key of ['make', 'model_group', 'reg_year', 'mileage_km', 'seller_country'] as const) {
      expect(toRequest({ ...golf, [key]: '' })).toBeNull()
    }
  })

  it('adds the optional fields only when filled in, and rejects numbers that are not numbers', () => {
    expect(toRequest({ ...golf, power_hp: '150', fuel: 'petrol', transmission: 'automatic' })).toMatchObject({
      power_hp: 150,
      fuel: 'petrol',
      transmission: 'automatic',
    })
    expect(toRequest({ ...golf, mileage_km: 'abc' })).toBeNull()
    expect(toRequest({ ...golf, reg_year: '20.5' })).toBeNull()
  })

  it('reads the asking price, or null when empty', () => {
    expect(askingEur({ ...golf, asking_price: '15900' })).toBe(15900)
    expect(askingEur(golf)).toBeNull()
  })
})
