import type { Assumptions } from '../../domain/assumptions'
import type { ImportCountry } from '../../domain/countries'
import { priceFlag, isUnusuallyCheap, type PriceFlag } from '../../domain/flags'
import { dealerMargin, landedCost, type DealerVatScheme, type LandedCost } from '../../domain/landedCost'
import { isNewVehicle } from '../../domain/newVehicle'
import type { Estimate, NoEstimateReason } from '../../model/types'
import { capitalize, km } from '../../ui/format'
import { isImportCountry } from '../buyer/buyerCost'
import { firstRegistration, type Answer, type AdNotes, type Draft } from '../buyer/CheckProvider'

export interface DealerSettings {
  /** Used cars from the EU: margin scheme, or normal (deductible) VAT. */
  scheme: DealerVatScheme
  /** Preparation, warranty, admin per car. */
  ownCostsSek: number
}

export const DEFAULT_SETTINGS: DealerSettings = { scheme: 'margin', ownCostsSek: 8000 }

/** One car in the dealer's list. */
export interface DealerRow {
  id: string
  draft: Draft
  notes: AdNotes
  /** The expected resale price in Sweden, in kr, as typed. */
  resale: string
  /** True while the ad is being read or priced. */
  loading: boolean
  /** True only while the model is reading this ad (one ad at a time). */
  reading?: boolean
  /** The last model answer. Null when the details are not complete enough to ask. */
  answer: Answer | null
  /** Set when the ad could not be read at all. */
  readError?: boolean
  /** Only for watchlist cars: the range when it was saved. */
  saved?: { low: number; high: number; at: string }
}

export type RowState = 'loading' | 'incomplete' | 'no_estimate' | 'ok'

export interface RowView {
  state: RowState
  reason?: NoEstimateReason
  name: string
  detail: string
  country: string
  asking: number | null
  estimate: Estimate | null
  flag: PriceFlag | null
  /** Asking price against the middle estimate, in percent (rounded). */
  diffPct: number | null
  unusuallyCheap: boolean
  cost: LandedCost | null
  resaleSek: number | null
  /** Resale price looks too low to be right (under half of what the car costs in Sweden). */
  resaleLooksWrong: boolean
  /** Null while the resale price is missing or looks wrong. */
  margin: number | null
  tags: string[]
}

const num = (text: string) => {
  const n = Number(text.replace(/\s/g, ''))
  return text.trim() !== '' && Number.isFinite(n) ? n : null
}

/** The landed cost of a car for a dealer. `priceEur` is chosen by the caller. */
export function dealerCost(
  a: Answer,
  country: ImportCountry,
  priceEur: number,
  assumptions: Assumptions,
  settings: DealerSettings,
  priceIncludesVat = a.priceIncludesVat,
  today = new Date(),
): LandedCost {
  return landedCost({
    priceEur,
    priceIncludesVat,
    country,
    isNew: isNewVehicle(a.request.mileage_km, firstRegistration(a), today),
    persona: 'dealer',
    dealerScheme: settings.scheme,
    transportOnInvoice: false,
    assumptions,
  })
}

export function viewRow(row: DealerRow, assumptions: Assumptions, settings: DealerSettings, today = new Date()): RowView {
  const d = row.draft
  const a = row.answer
  const name = [d.make, d.model_group].filter(Boolean).map(capitalize).join(' ') || 'Unknown car'
  const detail = [d.reg_year, d.mileage_km && km(Number(d.mileage_km.replace(/\s/g, ''))), d.power_hp && `${d.power_hp} hp`].filter(Boolean).join(' · ')
  const base = {
    name,
    detail,
    country: d.seller_country,
    asking: a?.askingEur ?? num(d.asking_price),
    estimate: null,
    flag: null,
    diffPct: null,
    unusuallyCheap: false,
    cost: null,
    resaleSek: num(row.resale),
    resaleLooksWrong: false,
    margin: null,
    tags: [] as string[],
  }
  if (row.loading) return { ...base, state: 'loading' }
  if (!a) return { ...base, state: 'incomplete', tags: ['Details needed'] }

  const asking = a.askingEur
  const tags: string[] = []
  if (a.request.seller_country === 'CH') tags.push('Non-EU')
  if (row.notes.missing.length > 0) tags.push(`${row.notes.missing.length} field${row.notes.missing.length > 1 ? 's' : ''} to check`)

  const country = a.request.seller_country
  const cost = asking !== null && isImportCountry(country) ? dealerCost(a, country, asking, assumptions, settings, undefined, today) : null
  if (cost?.warnings.includes('marginNeedsGross')) tags.push('Price without VAT')

  const resaleSek = num(row.resale)
  const resaleLooksWrong = cost !== null && resaleSek !== null && resaleSek < cost.totalSek * 0.5
  const margin =
    cost !== null && resaleSek !== null && !resaleLooksWrong
      ? dealerMargin(resaleSek, cost, assumptions.swedishVatPct) - settings.ownCostsSek
      : null

  if (a.result.status !== 'ok') return { ...base, state: 'no_estimate', reason: a.result.reason, cost, resaleSek, resaleLooksWrong, margin, tags }

  const e = a.result.estimate
  return {
    ...base,
    state: 'ok',
    asking,
    estimate: e,
    flag: asking === null ? null : priceFlag(asking, e),
    diffPct: asking === null ? null : Math.round(((asking - e.mid) / e.mid) * 100),
    unusuallyCheap: asking !== null && isUnusuallyCheap(asking, e),
    cost,
    resaleSek,
    resaleLooksWrong,
    margin,
    tags,
  }
}

/** Highest margin first; cars without a margin (and without an estimate) come after, in their original order. */
export function sortByMargin<T extends { view: RowView }>(rows: T[]): T[] {
  return rows
    .map((r, i) => ({ r, i }))
    .sort((x, y) => {
      const mx = x.r.view.margin
      const my = y.r.view.margin
      if (mx !== null && my !== null) return my - mx
      if (mx !== null) return -1
      if (my !== null) return 1
      return x.i - y.i
    })
    .map(({ r }) => r)
}

/** Splits pasted text into ads: one ad per block, blocks separated by an empty line. */
export const splitAds = (text: string) => text.split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean)
