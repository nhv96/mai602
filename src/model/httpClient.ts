import type { CountryPrice, ExtractedAd, ModelClient, Options, SimilarListing } from './types'
import { isEstimate } from './validate'

/** Long, because a sleeping server can need a minute to wake up, and a local LLM can be slow. */
export const DEFAULT_TIMEOUT_MS = 90_000
/** The model's data starts here (cars first registered 2016-2026). */
const OLDEST_YEAR = 2016

const isEstimateLike = (r: object) => {
  const { low, mid, high, confidence } = r as CountryPrice
  return [low, mid, high].every((n) => typeof n === 'number') && ['low', 'medium', 'high'].includes(confidence)
}

const isOptions = (v: unknown): v is Options =>
  typeof v === 'object' && v !== null && Array.isArray((v as Options).make) && Array.isArray((v as Options).model_group)

export function createHttpClient(baseUrl: string, fetchFn: typeof fetch = (...args) => fetch(...args), timeoutMs = DEFAULT_TIMEOUT_MS): ModelClient {
  const base = baseUrl.replace(/\/+$/, '')
  let cached: Promise<Options | null> | undefined
  const extracting = new Map<string, Promise<ExtractedAd | null>>()

  async function loadOptions(): Promise<Options | null> {
    try {
      const response = await fetchFn(`${base}/options`, { signal: AbortSignal.timeout(timeoutMs) })
      if (!response.ok) return null
      const body: unknown = await response.json().catch(() => null)
      return isOptions(body) ? body : null
    } catch {
      return null
    }
  }

  const options = () => {
    // A failed load is not kept, so the next call tries again.
    cached ??= loadOptions().then((o) => {
      if (!o) cached = undefined
      return o
    })
    return cached
  }

  async function post(path: string, body: unknown): Promise<unknown> {
    try {
      const response = await fetchFn(`${base}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      })
      return response.ok ? await response.json().catch(() => null) : null
    } catch {
      return null
    }
  }

  return {
    source: 'model',
    options,
    async similar(car, k = 3) {
      const body = await post('/similar', { car, k })
      return Array.isArray(body) ? (body as SimilarListing[]) : []
    },
    async compare(car) {
      const body = await post('/compare', { car })
      const isRow = (r: unknown) =>
        typeof r === 'object' && r !== null && typeof (r as CountryPrice).country === 'string' && isEstimateLike(r)
      return Array.isArray(body) && body.every(isRow) ? (body as CountryPrice[]) : null
    },
    extractAd(text) {
      // Reading an ad is slow and heavy for the model. The same text asked twice at once (React's dev mode
      // runs effects twice) shares one request. Once it is done, asking again starts a new one.
      const running = extracting.get(text)
      if (running) return running
      const request = post('/extract-ad', { text })
        .then((body) => {
          const ad = body as ExtractedAd | null
          return ad && typeof ad === 'object' && typeof ad.car === 'object' && ad.car !== null ? ad : null
        })
        .finally(() => extracting.delete(text))
      extracting.set(text, request)
      return request
    },
    async estimate(request) {
      // The service answers every car (an unknown model becomes "other"), so we check first.
      const known = await options()
      if (known) {
        if (!known.make.includes(request.make) || !known.model_group.includes(request.model_group) || request.model_group === 'other')
          return { status: 'no_estimate', reason: 'unknown_car' }
        const countries = known.seller_country
        if (request.reg_year < OLDEST_YEAR || (countries && !countries.includes(request.seller_country)))
          return { status: 'no_estimate', reason: 'not_enough_data' }
      }
      let response: Response
      try {
        response = await fetchFn(`${base}/estimate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(request),
          signal: AbortSignal.timeout(timeoutMs),
        })
      } catch {
        return { status: 'no_estimate', reason: 'unreachable' }
      }
      if (!response.ok) return { status: 'no_estimate', reason: 'service_error' }
      const body: unknown = await response.json().catch(() => null)
      return isEstimate(body)
        ? { status: 'ok', estimate: body }
        : { status: 'no_estimate', reason: 'invalid_response' }
    },
  }
}
