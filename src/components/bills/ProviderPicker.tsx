import { Check } from 'lucide-react'
import type { BillProviderInfo } from '@/lib/bills/catalog'

interface Props {
  providers: BillProviderInfo[]
  value: string
  onChange: (id: string) => void
  disabled?: boolean
}

export function ProviderPicker({ providers, value, onChange, disabled }: Props) {
  return (
    <div role="radiogroup" aria-label="Provider" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {providers.map((p) => {
        const selected = p.id === value
        return (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onChange(p.id)}
            className="flex min-h-[56px] items-center gap-2.5 rounded-2xl px-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60"
            style={{
              background: selected ? '#fff' : 'var(--surface-strong)',
              border: `1.5px solid ${selected ? 'var(--accent)' : 'var(--border)'}`,
              outlineColor: 'var(--focus)',
            }}
          >
            <span
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
              style={{ background: p.color }}
              aria-hidden
            >
              {p.name.slice(0, 2).toUpperCase()}
            </span>
            <span className="flex-1 text-sm font-semibold">{p.name}</span>
            {selected && <Check className="size-4" style={{ color: 'var(--success)' }} />}
          </button>
        )
      })}
    </div>
  )
}
