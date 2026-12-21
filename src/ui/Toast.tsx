import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

// The small cards that pop up in the corner. Add a new one by adding a key here.
const TOASTS = {
  checked: { title: 'Noted', text: 'Marked as checked. You can still change the value at any time.' },
  prototype: {
    title: 'Not part of this prototype',
    text: 'This works in the finished app. In this prototype it only shows this note.',
  },
  reported: {
    title: 'Thanks – we will check this value',
    text: 'Your report is sent with the ad text, nothing else. The estimate stays as it is until you change the value.',
  },
  answer: {
    title: 'Thanks for your answer',
    text: 'It helps us improve the explanations. It is not linked to you or your car.',
  },
} as const

export type ToastKey = keyof typeof TOASTS

const ToastContext = createContext<(key: ToastKey) => void>(() => {})
export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [key, setKey] = useState<ToastKey | null>(null)
  const show = useCallback((k: ToastKey) => setKey(k), [])
  const toast = key ? TOASTS[key] : null

  // The card closes itself after 10 seconds. "Close" does it sooner.
  useEffect(() => {
    if (!key) return
    const t = setTimeout(() => setKey(null), 10000)
    return () => clearTimeout(t)
  }, [key])

  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <h4>{toast.title}</h4>
          <p>{toast.text}</p>
          <button type="button" className="link-btn" onClick={() => setKey(null)}>
            Close
          </button>
        </div>
      )}
    </ToastContext.Provider>
  )
}

/** A button for something that is not built in the prototype: it shows the "Not part of this prototype" card. */
export function NotYet({ children, className }: { children: ReactNode; className?: string }) {
  const show = useToast()
  return (
    <button type="button" className={className} onClick={() => show('prototype')}>
      {children}
    </button>
  )
}
