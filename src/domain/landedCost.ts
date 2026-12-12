import type { Assumptions } from './assumptions'
import { isEuCountry, type ImportCountry } from './countries'

export type Persona = 'private' | 'dealer'
export type DealerVatScheme = 'margin' | 'deductible'

export interface LandedCostInput {
  priceEur: number
  priceIncludesVat: boolean
  country: ImportCountry
  /** "New" in the VAT sense, see newVehicle.ts. */
  isNew: boolean
  persona: Persona
  dealerScheme: DealerVatScheme
  /** Only matters for a private buyer of a new EU car. */
  transportOnInvoice: boolean
  assumptions: Assumptions
}

export type CostLineKey = 'carPrice' | 'transport' | 'duty' | 'vat' | 'originCheck' | 'plates' | 'inspection'

export type VatCase =
  | 'privateUsed'
  | 'privateNew'
  | 'dealerMargin'
  | 'dealerDeductible'
  | 'privateNonEu'
  | 'dealerNonEu'

export type CostWarning = 'sellerVatAdded' | 'marginNeedsGross'

export interface LandedCost {
  vatCase: VatCase
  lines: { key: CostLineKey; amountSek: number }[]
  totalSek: number
  warnings: CostWarning[]
}

export function netPriceEur(priceEur: number, includesVat: boolean, vatPct: number): number {
  return includesVat ? priceEur / (1 + vatPct / 100) : priceEur
}

export function grossPriceEur(priceEur: number, includesVat: boolean, vatPct: number): number {
  return includesVat ? priceEur : priceEur * (1 + vatPct / 100)
}

function vatCaseFor(input: LandedCostInput): VatCase {
  const dealer = input.persona === 'dealer'
  if (!isEuCountry(input.country)) return dealer ? 'dealerNonEu' : 'privateNonEu'
  if (!dealer) return input.isNew ? 'privateNew' : 'privateUsed'
  // The margin scheme is not allowed for cars that count as new.
  return input.isNew || input.dealerScheme === 'deductible' ? 'dealerDeductible' : 'dealerMargin'
}

export function landedCost(input: LandedCostInput): LandedCost {
  const { priceEur, priceIncludesVat, country, assumptions: a } = input
  const vatCase = vatCaseFor(input)
  const sellerVat = a.sellerVatPct[country]
  const transport = a.transportSek[country]
  const warnings: CostWarning[] = []

  let carPriceEur = priceEur
  if (vatCase === 'privateUsed') {
    carPriceEur = grossPriceEur(priceEur, priceIncludesVat, sellerVat)
    if (!priceIncludesVat) warnings.push('sellerVatAdded')
  } else if (vatCase === 'privateNew' || vatCase === 'dealerDeductible') {
    carPriceEur = netPriceEur(priceEur, priceIncludesVat, sellerVat)
  } else if (vatCase === 'dealerMargin' && !priceIncludesVat) {
    warnings.push('marginNeedsGross')
  }
  const carPrice = carPriceEur * a.sekPerEur

  let duty = 0
  let vat = 0
  if (vatCase === 'privateNew') {
    vat = (a.swedishVatPct / 100) * (carPrice + (input.transportOnInvoice ? transport : 0))
  } else if (vatCase === 'privateNonEu') {
    duty = (a.dutyPct / 100) * (carPrice + transport)
    vat = (a.swedishVatPct / 100) * (carPrice + transport + duty)
  } else if (vatCase === 'dealerNonEu') {
    // Import VAT is treated as deductible for dealers (unverified).
    duty = (a.dutyPct / 100) * (carPrice + transport)
  }

  const lines: LandedCost['lines'] = [
    { key: 'carPrice', amountSek: carPrice },
    { key: 'transport', amountSek: transport },
    ...(duty ? [{ key: 'duty' as const, amountSek: duty }] : []),
    ...(vat ? [{ key: 'vat' as const, amountSek: vat }] : []),
    { key: 'originCheck', amountSek: a.originCheckSek },
    { key: 'plates', amountSek: a.platesSek },
    { key: 'inspection', amountSek: a.inspectionSek },
  ]
  return { vatCase, lines, totalSek: lines.reduce((sum, l) => sum + l.amountSek, 0), warnings }
}

/**
 * Dealer margin in SEK. `resaleSek` includes Swedish VAT.
 * Margin scheme: VAT is paid only on (resale - purchase price).
 * Otherwise: VAT on the whole resale price, costs are already without VAT.
 */
export function dealerMargin(resaleSek: number, cost: LandedCost, swedishVatPct: number): number {
  if (cost.vatCase === 'dealerMargin') {
    const purchase = cost.lines.find((l) => l.key === 'carPrice')?.amountSek ?? 0
    const vatShare = swedishVatPct / (100 + swedishVatPct)
    return resaleSek - cost.totalSek - vatShare * Math.max(0, resaleSek - purchase)
  }
  return resaleSek / (1 + swedishVatPct / 100) - cost.totalSek
}
