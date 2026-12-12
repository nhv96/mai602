import type { ModelClient } from './types'
import { isEstimate } from './validate'

/** Long, because a sleeping server can need a minute to wake up. */
const TIMEOUT_MS = 90_000

export function createHttpClient(baseUrl: string, fetchFn: typeof fetch = (...args) => fetch(...args)): ModelClient {
  const url = `${baseUrl.replace(/\/+$/, '')}/estimate`
  return {
    source: 'model',
    async estimate(request) {
      let response: Response
      try {
        response = await fetchFn(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(request),
          signal: AbortSignal.timeout(TIMEOUT_MS),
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
