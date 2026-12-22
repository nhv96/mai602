import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { createMockClient } from '../../model/mockClient'
import { ModelProvider } from '../../model/ModelProvider'
import type { ExtractedAd, ModelClient } from '../../model/types'
import { DealerProvider, useDealer } from './DealerProvider'

const ad = (make: string): ExtractedAd => ({
  car: { make, model_group: 'golf', reg_year: 2020, mileage_km: 60000, seller_country: 'DE' },
  asking_price: 10000,
  check: [],
  missing: [],
  method: 'llm',
})

describe('checking several ads', () => {
  it('reads the ads one at a time and shows each result as soon as it is ready', async () => {
    const started: string[] = []
    const release = new Map<string, () => void>()
    let running = 0
    let mostAtOnce = 0
    const client: ModelClient = {
      ...createMockClient(),
      extractAd: (text) => {
        started.push(text)
        mostAtOnce = Math.max(mostAtOnce, ++running)
        return new Promise((resolve) =>
          release.set(text, () => {
            running--
            resolve(ad('volkswagen'))
          }),
        )
      },
    }
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ModelProvider client={client}>
        <DealerProvider>{children}</DealerProvider>
      </ModelProvider>
    )
    const { result } = renderHook(() => useDealer(), { wrapper })

    act(() => {
      result.current.checkAds('first\n\nsecond\n\nthird')
    })
    expect(result.current.rows.map((r) => r.loading)).toEqual([true, true, true])
    expect(started).toEqual(['first']) // only one ad is being read
    expect(result.current.rows.map((r) => !!r.reading)).toEqual([true, false, false])

    await act(async () => release.get('first')!())
    await waitFor(() => expect(started).toEqual(['first', 'second']))
    await waitFor(() => expect(result.current.rows.map((r) => r.loading)).toEqual([false, true, true]))
    expect(result.current.rows[0].answer).not.toBeNull()
    expect(result.current.rows.map((r) => !!r.reading)).toEqual([false, true, false])

    await act(async () => release.get('second')!())
    await waitFor(() => expect(started).toEqual(['first', 'second', 'third']))
    await act(async () => release.get('third')!())
    await waitFor(() => expect(result.current.rows.every((r) => !r.loading)).toBe(true))
    expect(mostAtOnce).toBe(1)
  })

  it('stops reading the old ads when a new check starts', async () => {
    const started: string[] = []
    const release: Array<() => void> = []
    const client: ModelClient = {
      ...createMockClient(),
      extractAd: (text) => {
        started.push(text)
        return new Promise((resolve) => release.push(() => resolve(ad('volkswagen'))))
      },
    }
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ModelProvider client={client}>
        <DealerProvider>{children}</DealerProvider>
      </ModelProvider>
    )
    const { result } = renderHook(() => useDealer(), { wrapper })
    act(() => {
      result.current.checkAds('old one\n\nold two')
    })
    act(() => {
      result.current.checkAds('new one')
    })
    await act(async () => release[0]())
    await waitFor(() => expect(started).toContain('new one'))
    expect(started).not.toContain('old two')
  })
})
