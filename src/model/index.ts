import { createHttpClient, DEFAULT_TIMEOUT_MS } from './httpClient'
import { createMockClient } from './mockClient'
import type { ModelClient } from './types'

// Developer switch: open the app with ?demoError=1 to see error screens
// (?demoError=0 turns it off again).
function demoErrorRequested(): boolean {
  const flag = new URLSearchParams(window.location.search).get('demoError')
  if (flag) sessionStorage.setItem('carcheck.demoError', flag)
  return sessionStorage.getItem('carcheck.demoError') === '1'
}

export function createModelClient(): ModelClient {
  const url = import.meta.env.VITE_MODEL_API_URL
  // VITE_MODEL_TIMEOUT: seconds to wait for the model service (keep it above OLLAMA_TIMEOUT).
  const seconds = Number(import.meta.env.VITE_MODEL_TIMEOUT)
  const timeoutMs = seconds > 0 ? seconds * 1000 : DEFAULT_TIMEOUT_MS
  return url ? createHttpClient(url, undefined, timeoutMs) : createMockClient({ forceError: demoErrorRequested })
}
