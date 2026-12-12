export type PriceFlag = 'below' | 'fair' | 'above'

export const UNUSUALLY_CHEAP_FACTOR = 0.85

export function priceFlag(askingEur: number, range: { low: number; high: number }): PriceFlag {
  if (askingEur < range.low) return 'below'
  return askingEur > range.high ? 'above' : 'fair'
}

export function isUnusuallyCheap(askingEur: number, range: { low: number }): boolean {
  return askingEur < range.low * UNUSUALLY_CHEAP_FACTOR
}
