export interface Range {
  low: number
  mid: number
  high: number
}

export const CLOSE_OVERLAP_SHARE = 0.5

/** Two ranges overlap by more than half of the narrower one. */
export function tooCloseToCall(a: Range, b: Range): boolean {
  const overlap = Math.min(a.high, b.high) - Math.max(a.low, b.low)
  const narrower = Math.min(a.high - a.low, b.high - b.low)
  if (narrower <= 0) return overlap >= 0
  return overlap / narrower > CLOSE_OVERLAP_SHARE
}

/** Cheapest first. Rows close to the cheapest, and the cheapest itself, are marked. */
export function rankByLanded<T extends { landed: Range }>(rows: T[]): (T & { rank: number; tooClose: boolean })[] {
  const sorted = [...rows].sort((x, y) => x.landed.mid - y.landed.mid)
  const close = sorted.map((row, i) => i > 0 && tooCloseToCall(sorted[0].landed, row.landed))
  return sorted.map((row, i) => ({
    ...row,
    rank: i + 1,
    tooClose: i === 0 ? close.includes(true) : close[i],
  }))
}
