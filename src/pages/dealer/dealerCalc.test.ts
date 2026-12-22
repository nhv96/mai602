import { describe, expect, it } from 'vitest'
import { DEFAULT_ASSUMPTIONS } from '../../domain/assumptions'
import { mockEstimate } from '../../model/mockClient'
import type { EstimateRequest } from '../../model/types'
import { EMPTY_DRAFT, toAnswer, type Draft } from '../buyer/CheckProvider'
import { DEFAULT_SETTINGS, sortByMargin, splitAds, viewRow, type DealerRow } from './dealerCalc'

const draft: Draft = { ...EMPTY_DRAFT, make: 'volkswagen', model_group: 'golf', reg_year: '2020', mileage_km: '60000', seller_country: 'DE', asking_price: '10000' }
const request: EstimateRequest = { make: 'volkswagen', model_group: 'golf', reg_year: 2020, mileage_km: 60000, seller_country: 'DE' }
const row = (change: Partial<DealerRow> = {}, d: Draft = draft): DealerRow => ({
  id: 'a',
  draft: d,
  notes: { check: [], missing: [] },
  resale: '',
  loading: false,
  answer: toAnswer(d, request, mockEstimate(request)),
  ...change,
})
const today = new Date(2026, 11, 3)
const noOwnCosts = { ...DEFAULT_SETTINGS, ownCostsSek: 0 }

describe('dealer rows', () => {
  it('margin scheme example from the design spec: 27 516 kr', () => {
    const v = viewRow(row({ resale: '160000' }), DEFAULT_ASSUMPTIONS, noOwnCosts, today)
    expect(v.margin).toBeCloseTo(27516, 1)
  })

  it('takes own costs off the margin', () => {
    const v = viewRow(row({ resale: '160000' }), DEFAULT_ASSUMPTIONS, DEFAULT_SETTINGS, today)
    expect(v.margin).toBeCloseTo(27516 - 8000, 1)
  })

  it('deductible VAT example: 5 111 kr for a 10 000 € net price', () => {
    const net = { ...draft, price_includes_vat: 'no' }
    const v = viewRow(row({ resale: '160000', draft: net, answer: toAnswer(net, request, mockEstimate(request)) }), DEFAULT_ASSUMPTIONS, { scheme: 'deductible', ownCostsSek: 0 }, today)
    // resale 160 000 incl. VAT = 128 000 without; cost 112 025 + 10 864
    expect(v.margin).toBeCloseTo(5111, 0)
  })

  it('flags a resale price under half of the cost as probably wrong, and gives no margin', () => {
    const v = viewRow(row({ resale: '26200' }), DEFAULT_ASSUMPTIONS, DEFAULT_SETTINGS, today)
    expect(v.resaleLooksWrong).toBe(true)
    expect(v.margin).toBeNull()
  })

  it('has no margin without a resale price, and says what is missing for incomplete rows', () => {
    expect(viewRow(row(), DEFAULT_ASSUMPTIONS, DEFAULT_SETTINGS, today).margin).toBeNull()
    expect(viewRow(row({ answer: null }), DEFAULT_ASSUMPTIONS, DEFAULT_SETTINGS, today).state).toBe('incomplete')
    expect(viewRow(row({ loading: true }), DEFAULT_ASSUMPTIONS, DEFAULT_SETTINGS, today).state).toBe('loading')
  })

  it('tags a Swiss car as non-EU', () => {
    const ch = { ...request, seller_country: 'CH' }
    const d = { ...draft, seller_country: 'CH' }
    const v = viewRow(row({ draft: d, answer: toAnswer(d, ch, mockEstimate(ch)) }), DEFAULT_ASSUMPTIONS, DEFAULT_SETTINGS, today)
    expect(v.tags).toContain('Non-EU')
  })

  it('sorts best margin first, rows without a margin last in their order', () => {
    const view = (margin: number | null) => ({ view: { margin } as never })
    const sorted = sortByMargin([{ id: 'x', ...view(null) }, { id: 'y', ...view(5) }, { id: 'z', ...view(9) }, { id: 'w', ...view(null) }])
    expect(sorted.map((r) => r.id)).toEqual(['z', 'y', 'x', 'w'])
  })

  it('splits pasted text into ads at empty lines', () => {
    expect(splitAds('Golf 2020\n15.000 €\n\n\n  \nPolo 2019\n9.000 €\n')).toEqual(['Golf 2020\n15.000 €', 'Polo 2019\n9.000 €'])
    expect(splitAds('   ')).toEqual([])
  })
})

describe('links', () => {
  it('detects a pasted link but not ad text', async () => {
    const { isLink } = await import('../buyer/listing')
    expect(isLink('https://www.autoscout24.de/angebote/vw-golf')).toBe(true)
    expect(isLink('  www.mobile.de/x  ')).toBe(true)
    expect(isLink('VW Golf 2020, 60 000 km, https://x.de')).toBe(false)
  })
})
