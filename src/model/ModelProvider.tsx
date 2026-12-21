import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { createModelClient } from './index'
import type { ModelClient, Options } from './types'

const ModelContext = createContext<ModelClient | null>(null)

/** One model client for the whole app (the real service or the mock, see VITE_MODEL_API_URL). */
export function ModelProvider({ children, client }: { children: ReactNode; client?: ModelClient }) {
  const value = useMemo(() => client ?? createModelClient(), [client])
  return <ModelContext.Provider value={value}>{children}</ModelContext.Provider>
}

export function useModel(): ModelClient {
  const client = useContext(ModelContext)
  if (!client) throw new Error('useModel needs a ModelProvider')
  return client
}

/** The values the model knows, for the form dropdowns. Null while loading or when they cannot be loaded. */
export function useOptions(): Options | null {
  const model = useModel()
  const [options, setOptions] = useState<Options | null>(null)
  useEffect(() => {
    let alive = true
    model.options().then((o) => alive && setOptions(o))
    return () => {
      alive = false
    }
  }, [model])
  return options
}
