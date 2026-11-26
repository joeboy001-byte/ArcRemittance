import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { TokenIcon } from '@/components/shared/TokenIcon'
import { TOKENS, type TokenSymbol } from '@/config/tokens'
import type { Balances } from '@/hooks/useTokenBalances'

interface Props {
  value: TokenSymbol
  onChange: (symbol: TokenSymbol) => void
  balances: Balances
  label: string
  /** Tokens that cannot be picked (for example the other side of a swap). */
  disabled?: readonly TokenSymbol[]
}

export function TokenSelect({ value, onChange, balances, label, disabled = [] }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const selected = TOKENS.find((t) => t.symbol === value) ?? TOKENS[0]

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent) {
        if (e.key === 'Escape') setOpen(false)
        return
      }
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label={`${label}: ${selected.symbol}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-[44px] items-center gap-2 rounded-full px-3 py-1.5"
        style={{ background: 'var(--surface-strong)', border: '1px solid var(--border)' }}
      >
        <TokenIcon symbol={selected.symbol} size={24} />
        <span className="text-sm font-bold">{selected.symbol}</span>
        <ChevronDown className="size-4" style={{ color: 'var(--subtle)' }} />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={label}
          className="absolute right-0 z-20 mt-2 w-60 overflow-hidden rounded-2xl p-1"
          style={{
            background: 'rgba(255,255,255,0.97)',
            border: '1px solid var(--border)',
            boxShadow: '0 12px 40px rgba(18,45,69,0.16)',
          }}
        >
          {TOKENS.map((token) => {
            const bal = balances[token.symbol]
            const off = disabled.includes(token.symbol)
            return (
              <li key={token.symbol} role="option" aria-selected={token.symbol === value}>
                <button
                  type="button"
                  disabled={off}
                  onClick={() => {
                    onChange(token.symbol)
                    setOpen(false)
                  }}
                  className="flex min-h-[48px] w-full items-center gap-3 rounded-xl px-3 text-left hover:bg-black/5 disabled:opacity-40"
                >
                  <TokenIcon symbol={token.symbol} size={28} />
                  <span className="flex-1">
                    <span className="block text-sm font-semibold">{token.symbol}</span>
                    <span className="block text-xs" style={{ color: 'var(--muted)' }}>
                      {token.name}
                    </span>
                  </span>
                  <span className="text-xs tabular-nums" style={{ color: 'var(--muted)' }}>
                    {bal ? bal.toFixed(token.displayDigits) : '--'}
                  </span>
                  {token.symbol === value && <Check className="size-4" style={{ color: 'var(--success)' }} />}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
