import type { ReactNode } from 'react'

type Kind = 'green' | 'blue' | 'yellow' | 'red' | 'grey'

export function Badge({ kind, children }: { kind: Kind; children: ReactNode }) {
  return <span className={`badge badge-${kind}`}>{children}</span>
}

export function Confidence({ level }: { level: 'High' | 'Medium' }) {
  return <Badge kind={level === 'High' ? 'blue' : 'yellow'}>{level}</Badge>
}
