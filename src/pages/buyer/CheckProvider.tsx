import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { DEFAULT_ASSUMPTIONS, type Assumptions } from '../../domain/assumptions'
import type { EstimateRequest, EstimateResult } from '../../model/types'

/** What the user typed or what we read from the ad. Everything is text, like in the form fields. */
export interface Draft {
  make: string
  model_group: string
  reg_year: string
  mileage_km: string
  seller_country: string
  asking_price: string
  power_hp: string
  fuel: string
  transmission: string
  /** 'yes' (default) or 'no': does the asking price include the seller country's VAT? */
  price_includes_vat: string
  /** 1-12, only asked when the year alone cannot tell whether the car counts as new. */
  reg_month: string
}

export const EMPTY_DRAFT: Draft = {
  make: '',
  model_group: '',
  reg_year: '',
  mileage_km: '',
  seller_country: '',
  asking_price: '',
  power_hp: '',
  fuel: '',
  transmission: '',
  price_includes_vat: 'yes',
  reg_month: '',
}

/** Notes from reading the ad: what to look at, and which fields were not found. */
export interface AdNotes {
  check: string[]
  missing: string[]
}

/** The request behind the last answer, with what the cost calculation needs, and the model's answer. */
export interface Answer {
  request: EstimateRequest
  askingEur: number | null
  priceIncludesVat: boolean
  /** 1-12, or null when not asked. */
  regMonth: number | null
  result: EstimateResult
}

interface Check {
  adText: string
  setAdText(text: string): void
  draft: Draft
  setDraft(draft: Draft): void
  notes: AdNotes
  setNotes(notes: AdNotes): void
  /** The request behind the last answer, and the answer. Null before the first estimate. */
  answer: Answer | null
  setAnswer(answer: Answer | null): void
  /** Every number behind the cost to Sweden. The user can change them; kept in the browser. */
  assumptions: Assumptions
  setAssumptions(assumptions: Assumptions): void
  /** The price of a similar car in Sweden, typed by the user (text, kr). */
  swedishPrice: string
  setSwedishPrice(price: string): void
  /** The user chose to enter the details without pasting an ad. */
  reset(): void
}

const CheckContext = createContext<Check | null>(null)

const ASSUMPTIONS_KEY = 'autocompair-assumptions'
const SE_PRICE_KEY = 'autocompair-se-price'

function loadAssumptions(): Assumptions {
  try {
    const saved = JSON.parse(localStorage.getItem(ASSUMPTIONS_KEY) ?? 'null')
    // Keep the saved values, but fill in anything a newer version added.
    return saved ? { ...DEFAULT_ASSUMPTIONS, ...saved } : DEFAULT_ASSUMPTIONS
  } catch {
    return DEFAULT_ASSUMPTIONS
  }
}

export function CheckProvider({ children }: { children: ReactNode }) {
  const [adText, setAdText] = useState('')
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT)
  const [notes, setNotes] = useState<AdNotes>({ check: [], missing: [] })
  const [answer, setAnswer] = useState<Answer | null>(null)
  const [assumptions, setAssumptions] = useState<Assumptions>(loadAssumptions)
  const [swedishPrice, setSwedishPrice] = useState(() => localStorage.getItem(SE_PRICE_KEY) ?? '')
  useEffect(() => {
    localStorage.setItem(ASSUMPTIONS_KEY, JSON.stringify(assumptions))
  }, [assumptions])
  useEffect(() => {
    localStorage.setItem(SE_PRICE_KEY, swedishPrice)
  }, [swedishPrice])
  const reset = useCallback(() => {
    setDraft(EMPTY_DRAFT)
    setNotes({ check: [], missing: [] })
    setAnswer(null)
  }, [])
  return (
    <CheckContext.Provider value={{ adText, setAdText, draft, setDraft, notes, setNotes, answer, setAnswer, reset, assumptions, setAssumptions, swedishPrice, setSwedishPrice }}>
      {children}
    </CheckContext.Provider>
  )
}

export function useCheck(): Check {
  const check = useContext(CheckContext)
  if (!check) throw new Error('useCheck needs a CheckProvider')
  return check
}

const num = (text: string) => (text.trim() === '' ? undefined : Number(text.replace(/\s/g, '')))

/** The model request, or null while a field that is needed for an estimate is empty or not a number. */
export function toRequest(d: Draft): EstimateRequest | null {
  const reg_year = num(d.reg_year)
  const mileage_km = num(d.mileage_km)
  const power_hp = num(d.power_hp)
  if (!d.make.trim() || !d.model_group.trim() || !d.seller_country) return null
  if (reg_year === undefined || !Number.isInteger(reg_year) || reg_year < 1950 || reg_year > 2030) return null
  if (mileage_km === undefined || !(mileage_km >= 0)) return null
  if (power_hp !== undefined && !(power_hp >= 1)) return null
  return {
    make: d.make.trim().toLowerCase(),
    model_group: d.model_group.trim().toLowerCase(),
    reg_year,
    mileage_km: Math.round(mileage_km),
    seller_country: d.seller_country,
    ...(power_hp !== undefined ? { power_hp: Math.round(power_hp) } : {}),
    ...(d.fuel ? { fuel: d.fuel as EstimateRequest['fuel'] } : {}),
    ...(d.transmission ? { transmission: d.transmission as EstimateRequest['transmission'] } : {}),
  }
}

export const askingEur = (d: Draft): number | null => {
  const n = num(d.asking_price)
  return n !== undefined && n > 0 ? n : null
}

/** "YYYY-MM" for the new-vehicle rule. Without a month, December is used: the more expensive "new" case wins. */
export const firstRegistration = (a: Pick<Answer, 'request' | 'regMonth'>) =>
  `${a.request.reg_year}-${String(a.regMonth ?? 12).padStart(2, '0')}`

/** Puts a model answer together with what the cost calculation needs from the form. */
export function toAnswer(draft: Draft, request: EstimateRequest, result: EstimateResult): Answer {
  const month = Number(draft.reg_month)
  return {
    request,
    askingEur: askingEur(draft),
    priceIncludesVat: draft.price_includes_vat !== 'no',
    regMonth: month >= 1 && month <= 12 ? month : null,
    result,
  }
}
