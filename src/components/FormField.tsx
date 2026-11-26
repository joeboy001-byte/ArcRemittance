import type { ReactNode } from 'react'

interface Props {
  label: string
  hint?: ReactNode
  error?: string
  children: ReactNode
}

export function FormField({ label, hint, error, children }: Props) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-xs font-semibold" style={{ color: 'var(--ink-2)' }}>
        <span>{label}</span>
        {hint && (
          <span className="font-medium tabular-nums" style={{ color: 'var(--subtle)' }}>
            {hint}
          </span>
        )}
      </span>
      {children}
      {error && (
        <span className="mt-1.5 block text-xs" style={{ color: 'var(--danger)' }} role="alert">
          {error}
        </span>
      )}
    </label>
  )
}
