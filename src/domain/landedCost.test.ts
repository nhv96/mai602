import { describe, expect, it } from 'vitest'
import { DEFAULT_ASSUMPTIONS } from './assumptions'
import { dealerMargin, landedCost, type LandedCostInput } from './landedCost'

const base: LandedCostInput = {
  priceEur: 10000,
  priceIncludesVat: true,
  country: 'DE',
  isNew: false,
  persona: 'private',
  dealerScheme: 'margin',
  transportOnInvoice: false,
  assumptions: DEFAULT_ASSUMPTIONS,
}

// The numbers below are the worked examples in docs/design-spec.md, section 6.6.
describe('landed cost', () => {
  it('private, used, DE', () => {
    expect(landedCost(base).totalSek).toBeCloseTo(122889, 2)
  })

  it('private, new, DE pays Swedish VAT on the net price', () => {
    const cost = landedCost({ ...base, priceEur: 30000, isNew: true })
    expect(cost.vatCase).toBe('privateNew')
    expect(cost.totalSek).toBeCloseTo(363883.96, 1)
  })

  it('adds transport to the VAT base only when it is on the invoice', () => {
    const without = landedCost({ ...base, isNew: true })
    const withIt = landedCost({ ...base, isNew: true, transportOnInvoice: true })
    expect(withIt.totalSek - without.totalSek).toBeCloseTo(2000, 6)
  })

  it('private, used, CH pays duty and import VAT', () => {
    expect(landedCost({ ...base, country: 'CH' }).totalSek).toBeCloseTo(173398.375, 2)
  })

  it('adds seller VAT when a private used price is without VAT', () => {
    const cost = landedCost({ ...base, priceIncludesVat: false })
    expect(cost.warnings).toContain('sellerVatAdded')
    expect(cost.totalSek).toBeCloseTo(122889 + 112025 * 0.19, 2)
  })

  it('never uses the margin scheme for a new car', () => {
    expect(landedCost({ ...base, persona: 'dealer', isNew: true }).vatCase).toBe('dealerDeductible')
  })

  it('warns when the margin scheme meets a price without VAT', () => {
    expect(landedCost({ ...base, persona: 'dealer', priceIncludesVat: false }).warnings).toContain('marginNeedsGross')
  })
})

describe('dealer margin', () => {
  it('margin scheme', () => {
    const cost = landedCost({ ...base, persona: 'dealer' })
    expect(dealerMargin(160000, cost, 25)).toBeCloseTo(27516, 2)
  })

  it('has no negative VAT when selling below the purchase price', () => {
    const cost = landedCost({ ...base, persona: 'dealer' })
    expect(dealerMargin(100000, cost, 25)).toBeCloseTo(100000 - cost.totalSek, 6)
  })

  it('deductible VAT', () => {
    const cost = landedCost({ ...base, persona: 'dealer', priceIncludesVat: false, dealerScheme: 'deductible' })
    expect(dealerMargin(160000, cost, 25)).toBeCloseTo(5111, 2)
  })
})
