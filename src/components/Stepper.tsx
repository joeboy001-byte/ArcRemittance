import { Check } from 'lucide-react'

const STEPS = ['Recipient', 'Amount', 'Review'] as const

interface Props {
  step: number
  onGo: (step: number) => void
}

export function Stepper({ step, onGo }: Props) {
  return (
    <nav aria-label="Progress" className="flex items-center">
      {STEPS.map((label, i) => {
        const done = i < step
        const active = i === step
        return (
          <div key={label} className="flex flex-1 items-center last:flex-none">
            <button
              type="button"
              disabled={!done}
              onClick={() => onGo(i)}
              aria-current={active ? 'step' : undefined}
              className="flex min-h-[44px] items-center gap-2 disabled:cursor-default"
            >
              <span
                className="flex size-7 items-center justify-center rounded-full text-xs font-bold tabular-nums transition-colors"
                style={{
                  background: done || active ? 'var(--accent)' : 'var(--surface-muted)',
                  color: done || active ? '#fff' : 'var(--subtle)',
                  boxShadow: active ? '0 0 0 4px rgba(133,177,237,0.4)' : 'none',
                }}
              >
                {done ? <Check className="size-3.5" /> : i + 1}
              </span>
              <span
                className="text-xs font-semibold"
                style={{ color: active ? 'var(--ink)' : 'var(--subtle)' }}
              >
                {label}
              </span>
            </button>
            {i < STEPS.length - 1 && (
              <span
                className="mx-2 h-0.5 flex-1 rounded-full transition-colors"
                style={{ background: done ? 'var(--accent)' : 'var(--border)' }}
              />
            )}
          </div>
        )
      })}
    </nav>
  )
}
