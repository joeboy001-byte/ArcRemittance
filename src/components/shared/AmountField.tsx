import type { ReactNode } from 'react'

interface Props {
  label: string
  value: string
  onChange?: (value: string) => void
  /** Maximum digits after the decimal point. */
  decimals: number
  /** Control shown beside the amount, such as a token picker or a fixed token tag. */
  right: ReactNode
  /** Small line under the amount. */
  footer?: ReactNode
  readOnly?: boolean
  placeholder?: string
  error?: string
}

export function AmountField({ label, value, onChange, decimals, right, footer, readOnly, placeholder, error }: Props) {
  return (
    <div>
      <div className="glass-inner rounded-3xl p-4">
        <label className="text-xs font-semibold" style={{ color: 'var(--muted)' }} htmlFor={`amt-${label}`}>
          {label}
        </label>
        <div className="mt-1 flex items-center gap-3">
          <input
            id={`amt-${label}`}
            inputMode="decimal"
            value={value}
            readOnly={readOnly}
            placeholder={placeholder ?? '0.00'}
            aria-invalid={Boolean(error)}
            onChange={(e) => {
              if (!onChange) return
              const next = e.target.value.replace(/,/g, '.')
              const pattern = new RegExp(`^\\d*\\.?\\d{0,${decimals}}$`)
              if (next === '' || pattern.test(next)) onChange(next)
            }}
            className="display min-w-0 flex-1 bg-transparent text-3xl font-bold tabular-nums outline-none placeholder:text-slate-300"
            style={{ color: 'var(--ink)' }}
          />
          {right}
        </div>
        {footer && (
          <div className="mt-2 flex items-center justify-between text-xs tabular-nums" style={{ color: 'var(--muted)' }}>
            {footer}
          </div>
        )}
      </div>
      {error && (
        <p className="mt-1.5 text-xs" style={{ color: 'var(--danger)' }} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
