import type { ReactNode } from 'react'

interface Props {
  label: string
  children: ReactNode
  hint?: string
}

export function InfoRow({ label, children, hint }: Props) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <div>
        <span className="text-xs" style={{ color: 'var(--muted)' }}>
          {label}
        </span>
        {hint && (
          <span className="block text-[11px]" style={{ color: 'var(--subtle)' }}>
            {hint}
          </span>
        )}
      </div>
      <div className="text-right text-sm font-medium tabular-nums">{children}</div>
    </div>
  )
}
