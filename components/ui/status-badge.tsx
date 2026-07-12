import type { PropsWithChildren } from 'react'

export type StatusTone = 'info' | 'warning' | 'danger' | 'success' | 'neutral'

export function StatusBadge({ children, tone = 'info' }: PropsWithChildren<{ tone?: StatusTone }>) {
  return <span className={`status-badge status-${tone}`}>{children}</span>
}
