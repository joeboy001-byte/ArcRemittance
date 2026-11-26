import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Loader2, LogIn, LogOut, Send } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { AddFundsButton } from '@/components/shared/AddFundsButton'

export function Header() {
  const { ready, authenticated, login, logout, address, email } = useAuth()
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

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

  const copy = async () => {
    if (!address) return
    try {
      await navigator.clipboard.writeText(address)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <header className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <div className="flex size-10 items-center justify-center rounded-2xl" style={{ background: 'var(--accent)' }}>
          <Send className="size-4 text-white" />
        </div>
        <div>
          <h1 className="display text-lg font-bold leading-tight">Arc Wallet</h1>
          <p className="text-xs" style={{ color: 'var(--muted)' }}>
            Remit, swap, bridge and send
          </p>
        </div>
      </div>

      {!ready ? (
        <button type="button" className="btn-ghost flex items-center gap-2" disabled>
          <Loader2 className="size-4 animate-spin" />
        </button>
      ) : !authenticated ? (
        <button type="button" onClick={login} className="btn-ghost flex items-center gap-2">
          <LogIn className="size-4" />
          <span className="text-sm">Login</span>
        </button>
      ) : (
        <div className="relative" ref={ref}>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={open}
            className="btn-ghost flex items-center gap-2"
          >
            <span className="size-2 rounded-full" style={{ background: 'var(--success)' }} />
            <span className="mono text-xs">{address ? `${address.slice(0, 6)}...${address.slice(-4)}` : 'Setting up...'}</span>
          </button>

          {open && (
            <div
              role="menu"
              className="absolute right-0 z-20 mt-2 w-64 rounded-2xl p-3"
              style={{
                background: 'rgba(255,255,255,0.97)',
                border: '1px solid var(--border)',
                boxShadow: '0 12px 40px rgba(18,45,69,0.16)',
              }}
            >
              {email && (
                <p className="truncate text-xs" style={{ color: 'var(--muted)' }}>
                  {email}
                </p>
              )}
              <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--subtle)' }}>
                Your wallet address
              </p>
              <p className="mono mt-1 break-all text-xs">{address ?? 'Creating your wallet...'}</p>
              <div className="mt-3 flex flex-col gap-2">
                <button
                  type="button"
                  role="menuitem"
                  className="btn-ghost flex items-center justify-center gap-2"
                  disabled={!address}
                  onClick={() => void copy()}
                >
                  {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                  {copied ? 'Copied' : 'Copy address'}
                </button>
                <AddFundsButton variant="ghost" onOpen={() => setOpen(false)} />
                <button
                  type="button"
                  role="menuitem"
                  className="btn-ghost flex items-center justify-center gap-2"
                  onClick={() => {
                    setOpen(false)
                    void logout()
                  }}
                >
                  <LogOut className="size-4" />
                  Log out
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
