import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Level } from '../data'

// ---------- Confidence: bars + a word, never colour alone ----------
const LEVELS: Record<Level, { label: string; on: number }> = {
  high: { label: 'High', on: 3 },
  medium: { label: 'Medium', on: 2 },
  low: { label: 'Low', on: 1 },
}

export function Confidence({ level, text }: { level: Level; text?: string }) {
  const { label, on } = LEVELS[level]
  return (
    <span className={`conf conf-${level}`}>
      {level === 'low' && <span className="icon" aria-hidden="true">!</span>}
      <span className="conf-bars" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <i key={i} className={i < on ? 'on' : ''} />
        ))}
      </span>
      {text ?? label}
    </span>
  )
}

export function Tag({ kind, children }: { kind: 'green' | 'red' | 'orange' | 'grey'; children: ReactNode }) {
  return <span className={`tag tag-${kind}`}>{children}</span>
}

// ---------- Stepper (private buyer) ----------
const STEPS = ['Paste ad', 'Check details', 'Price result', 'Cost to Sweden', 'Compare countries']

export function Stepper({ current }: { current: 1 | 2 | 3 | 4 | 5 }) {
  return (
    <ol className="stepper" aria-label="Steps">
      {STEPS.map((name, i) => {
        const n = i + 1
        const state = n < current ? 'done' : n === current ? 'current' : 'todo'
        return (
          <li key={name} className={`step step-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="step-circle">{state === 'done' ? '✓' : n}</span>
            {name}
          </li>
        )
      })}
    </ol>
  )
}

// ---------- The "Your car" card ----------
export function CarCard({
  title = 'Your car',
  sub,
  specs,
  action,
}: {
  title?: string
  sub: string
  specs: [string, string][]
  action: ReactNode
}) {
  return (
    <section className="car-card" aria-label={title}>
      <div className="car-card-title">
        <strong>{title}</strong>
        <span className="muted">{sub}</span>
      </div>
      <dl className="car-specs" style={{ margin: 0 }}>
        {specs.map(([label, value]) => (
          <div className="spec" key={label}>
            <dt style={{ display: 'contents' }}>
              <span>{label}</span>
            </dt>
            <dd style={{ margin: 0 }}>
              <strong>{value}</strong>
            </dd>
          </div>
        ))}
      </dl>
      {action}
    </section>
  )
}

export function BackLink({ to, children = 'Back' }: { to: string; children?: ReactNode }) {
  return (
    <Link to={to} className="back">
      <span aria-hidden="true">←</span> {children}
    </Link>
  )
}

// ---------- Range bar (price result) ----------
export function RangeBar({ axisMin, axisMax, asking, low, mid, high }: { axisMin: number; axisMax: number; asking?: number; low: number; mid: number; high: number }) {
  const pos = (v: number) => `${((v - axisMin) / (axisMax - axisMin)) * 100}%`
  const eur = (v: number) => `${String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} €`
  return (
    <div className="range">
      <div className="range-track">
        <div className="range-fair" style={{ left: pos(low), width: `${((high - low) / (axisMax - axisMin)) * 100}%` }} />
        <div className="range-estimate" style={{ left: pos(mid) }}>
          <span>Most likely {eur(mid)}</span>
        </div>
        {asking !== undefined && (
          <div className="range-asking" style={{ left: pos(asking) }}>
            <span>Asking {eur(asking)}</span>
          </div>
        )}
      </div>
      <div className="range-labels">
        <span style={{ left: pos(low) }}>Low {eur(low)}</span>
        <span style={{ left: pos(high) }}>High {eur(high)}</span>
      </div>
    </div>
  )
}
