import { describe, expect, it } from 'vitest'
import { isUnusuallyCheap, priceFlag } from './flags'
import { isNewVehicle, mayHaveMalus, needsFirstRegistration } from './newVehicle'
import { rankByLanded, tooCloseToCall } from './ranking'

const today = new Date(2026, 11, 3)

describe('new vehicle', () => {
  it('counts up to 6,000 km as new', () => {
    expect(isNewVehicle(6000, '2015-01', today)).toBe(true)
    expect(isNewVehicle(6001, '2015-01', today)).toBe(false)
  })

  it('counts up to 6 months as new', () => {
    expect(isNewVehicle(20000, '2026-06', today)).toBe(true)
    expect(isNewVehicle(20000, '2026-05', today)).toBe(false)
  })

  it('asks for the month only when it can matter', () => {
    expect(needsFirstRegistration(20000, 2026, today)).toBe(true)
    expect(needsFirstRegistration(20000, 2025, today)).toBe(false)
    expect(needsFirstRegistration(20000, 2025, new Date(2026, 2, 1))).toBe(true)
    expect(needsFirstRegistration(1000, 2026, today)).toBe(false)
  })

  it('warns about higher vehicle tax for recent cars only', () => {
    expect(mayHaveMalus(2023, today)).toBe(true)
    expect(mayHaveMalus(2021, today)).toBe(false)
  })
})

describe('price flag', () => {
  const range = { low: 100, high: 200 }

  it('treats the edges as fair', () => {
    expect([99, 100, 200, 201].map((p) => priceFlag(p, range))).toEqual(['below', 'fair', 'fair', 'above'])
  })

  it('marks under 85% of low as unusually cheap', () => {
    expect(isUnusuallyCheap(84, range)).toBe(true)
    expect(isUnusuallyCheap(85, range)).toBe(false)
  })
})

describe('ranking', () => {
  const r = (low: number, high: number) => ({ low, mid: (low + high) / 2, high })

  it('compares the overlap with the narrower range', () => {
    expect(tooCloseToCall(r(18, 22), r(18.5, 22.5))).toBe(true)
    expect(tooCloseToCall(r(15, 19), r(18, 22))).toBe(false)
  })

  it('sorts and marks both the cheapest and its close neighbour', () => {
    const ranked = rankByLanded([
      { id: 'far', landed: r(30, 34) },
      { id: 'near', landed: r(10.5, 14.5) },
      { id: 'cheapest', landed: r(10, 14) },
    ])
    expect(ranked.map((x) => [x.id, x.tooClose])).toEqual([
      ['cheapest', true],
      ['near', true],
      ['far', false],
    ])
  })
})
