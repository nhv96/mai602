import { createHttpClient } from './httpClient'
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
  return url ? createHttpClient(url) : createMockClient({ forceError: demoErrorRequested })
}
