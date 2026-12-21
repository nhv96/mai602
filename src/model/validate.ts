import type { Estimate } from './types'

const isNumber = (v: unknown) => typeof v === 'number' && Number.isFinite(v)
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

/** Checks a model answer before the app trusts it. */
export function isEstimate(value: unknown): value is Estimate {
  if (!isObject(value)) return false
  const { low, mid, high, currency, confidence, confidence_reason, explanation, explanation_baseline } = value
  return (
    [low, mid, high].every(isNumber) &&
    (low as number) <= (mid as number) &&
    (mid as number) <= (high as number) &&
    currency === 'EUR' &&
    ['low', 'medium', 'high'].includes(confidence as string) &&
    typeof confidence_reason === 'string' &&
    typeof explanation_baseline === 'string' &&
    Array.isArray(explanation) &&
    explanation.every(
      (f) => isObject(f) && typeof f.feature === 'string' && (typeof f.value === 'string' || f.value === null) && isNumber(f.effect_percent),
    )
  )
}
