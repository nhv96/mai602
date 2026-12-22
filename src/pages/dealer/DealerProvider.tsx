import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useModel } from '../../model/ModelProvider'
import type { ModelClient } from '../../model/types'
import { EMPTY_DRAFT, toAnswer, toRequest, type Draft } from '../buyer/CheckProvider'
import { DEFAULT_SETTINGS, splitAds, type DealerRow, type DealerSettings } from './dealerCalc'

const SETTINGS_KEY = 'autocompair-dealer-settings'
const WATCH_KEY = 'autocompair-dealer-watchlist'

interface Dealer {
  /** The ads of the last check. */
  rows: DealerRow[]
  /** Saved cars. Prices are asked again when the watchlist opens. */
  watch: DealerRow[]
  settings: DealerSettings
  setSettings(settings: DealerSettings): void
  /** Reads the pasted ads and prices each one. Returns the number of ads. */
  checkAds(text: string): number
  /** Saves new details for a car and asks for its price again. */
  saveDetails(id: string, draft: Draft): void
  setResale(id: string, resale: string): void
  find(id: string | null): DealerRow | undefined
  isWatched(id: string): boolean
  toggleWatch(id: string): void
  refreshWatch(): void
}

const DealerContext = createContext<Dealer | null>(null)

const uid = () => Math.random().toString(36).slice(2, 10)
const blank = (over: Partial<DealerRow> = {}): DealerRow => ({
  id: uid(),
  draft: EMPTY_DRAFT,
  notes: { check: [], missing: [] },
  resale: '',
  loading: false,
  answer: null,
  ...over,
})

function load<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback
  } catch {
    return fallback
  }
}

/** Asks the model for the price of a row, if its details are complete enough. */
async function price(model: ModelClient, draft: Draft) {
  const request = toRequest(draft)
  return request ? toAnswer(draft, request, await model.estimate(request)) : null
}

export function DealerProvider({ children }: { children: ReactNode }) {
  const model = useModel()
  const [rows, setRows] = useState<DealerRow[]>([])
  const [watch, setWatch] = useState<DealerRow[]>(() =>
    load<DealerRow[]>(WATCH_KEY, []).map((r) => ({ ...r, loading: false, answer: null })),
  )
  const [settings, setSettings] = useState<DealerSettings>(() => ({ ...DEFAULT_SETTINGS, ...load(SETTINGS_KEY, {}) }))
  // Only the newest request for a row may write its answer.
  const latest = useRef(new Map<string, number>())
  // Number of the newest check. An older check stops reading its remaining ads.
  const checkRun = useRef(0)

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  }, [settings])
  useEffect(() => {
    // Saved without answers: those are fetched again, so the user sees today's price.
    localStorage.setItem(WATCH_KEY, JSON.stringify(watch.map(({ answer: _answer, loading: _loading, reading: _reading, ...r }) => r)))
  }, [watch])

  const patch = useCallback((id: string, change: Partial<DealerRow> | ((r: DealerRow) => Partial<DealerRow>)) => {
    const apply = (list: DealerRow[]) => list.map((r) => (r.id === id ? { ...r, ...(typeof change === 'function' ? change(r) : change) } : r))
    setRows(apply)
    setWatch(apply)
  }, [])

  const reprice = useCallback(
    async (id: string, draft: Draft) => {
      const ticket = (latest.current.get(id) ?? 0) + 1
      latest.current.set(id, ticket)
      patch(id, { draft, loading: true })
      const answer = await price(model, draft)
      if (latest.current.get(id) === ticket) patch(id, { answer, loading: false })
    },
    [model, patch],
  )

  /** Reads one ad with the model, then starts pricing it. Resolves when the reading is done. */
  const readAd = useCallback(
    async (id: string, adText: string) => {
      patch(id, { reading: true })
      const ad = await model.extractAd(adText)
      if (!ad) {
        patch(id, { loading: false, reading: false, readError: true, notes: { check: ['We could not read this ad'], missing: [] } })
        return
      }
      const c = ad.car
      const s = (v: unknown) => (v === undefined || v === null ? '' : String(v))
      const draft: Draft = {
        ...EMPTY_DRAFT,
        make: s(c.make),
        model_group: s(c.model_group),
        reg_year: s(c.reg_year),
        mileage_km: s(c.mileage_km),
        seller_country: s(c.seller_country),
        asking_price: s(ad.asking_price),
        power_hp: s(c.power_hp),
        fuel: s(c.fuel),
        transmission: s(c.transmission),
      }
      patch(id, { reading: false, notes: { check: ad.check ?? [], missing: ad.missing ?? [] } })
      void reprice(id, draft) // pricing is light: it runs while the next ad is being read
    },
    [model, patch, reprice],
  )

  const checkAds = useCallback(
    (text: string) => {
      const ads = splitAds(text)
      const fresh = ads.map(() => blank({ loading: true }))
      const run = ++checkRun.current
      setRows(fresh)
      // Reading an ad is heavy for the model, so the ads are read one at a time, in order.
      void (async () => {
        for (let i = 0; i < fresh.length && run === checkRun.current; i++) {
          await readAd(fresh[i].id, ads[i])
        }
      })()
      return ads.length
    },
    [readAd],
  )

  const all = useMemo(() => [...rows, ...watch], [rows, watch])
  const find = useCallback((id: string | null) => (id ? all.find((r) => r.id === id) : undefined), [all])

  const toggleWatch = useCallback(
    (id: string) => {
      if (watch.some((r) => r.id === id)) {
        setWatch((w) => w.filter((r) => r.id !== id))
        return
      }
      const row = rows.find((r) => r.id === id)
      if (!row) return
      const e = row.answer?.result.status === 'ok' ? row.answer.result.estimate : null
      setWatch((w) => [
        ...w,
        { ...row, saved: e ? { low: e.low, high: e.high, at: new Date().toISOString() } : undefined },
      ])
    },
    [rows, watch],
  )

  const refreshWatch = useCallback(() => {
    watch.forEach((r) => reprice(r.id, r.draft))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reprice, watch.length])

  const value: Dealer = {
    rows,
    watch,
    settings,
    setSettings,
    checkAds,
    saveDetails: (id, draft) => void reprice(id, draft),
    setResale: (id, resale) => patch(id, { resale }),
    find,
    isWatched: (id) => watch.some((r) => r.id === id),
    toggleWatch,
    refreshWatch,
  }
  return <DealerContext.Provider value={value}>{children}</DealerContext.Provider>
}

export function useDealer(): Dealer {
  const dealer = useContext(DealerContext)
  if (!dealer) throw new Error('useDealer needs a DealerProvider')
  return dealer
}
