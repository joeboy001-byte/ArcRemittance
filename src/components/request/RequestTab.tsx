import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Check, Copy, ExternalLink, Link2, X } from 'lucide-react'
import { AddFundsButton } from '@/components/shared/AddFundsButton'
import { useTokenBalances } from '@/hooks/useTokenBalances'
import { TokenUSDC } from '@web3icons/react'
import { AmountField } from '@/components/shared/AmountField'
import { NetworkBadge } from '@/components/shared/NetworkBadge'
import { Notice } from '@/components/shared/Notice'
import { useAuth } from '@/hooks/useAuth'
import { useShareBase } from '@/hooks/useShareBase'
import { buildPaymentPath, cleanNote, NOTE_MAX, validateRequestAmount, type PaymentRequest } from '@/lib/paymentRequest'
import { requireChain } from '@/onchain-facts'
import { ARC_MAINNET_ID } from '@/config/tokens'

export function RequestTab() {
  const arc = requireChain(ARC_MAINNET_ID)
  const { ready, authenticated, login, address } = useAuth()
  const base = useShareBase()
  const { balances } = useTokenBalances()
  const [bannerDismissed, setBannerDismissed] = useState(false)

  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [touched, setTouched] = useState(false)
  const [request, setRequest] = useState<PaymentRequest | null>(null)
  const [copied, setCopied] = useState(false)

  const { amount: normalised, error } = validateRequestAmount(amount)

  const generate = () => {
    setTouched(true)
    if (!normalised || !address) return
    setRequest({ to: address, amount: normalised, note: cleanNote(note) })
    setCopied(false)
  }

  // The link is rebuilt from its path every render, so it always matches the current base.
  const path = request ? buildPaymentPath(request) : null
  const link = base && path ? `${base}${path}` : null

  const copy = async () => {
    if (!link) return
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className="glass-card space-y-4 rounded-3xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="display text-xl font-semibold">Request payment</h2>
          <p className="mt-0.5 text-sm text-pretty" style={{ color: 'var(--muted)' }}>
            Create a link your client can open to pay you in USDC.
          </p>
        </div>
        <NetworkBadge name={arc.name} />
      </div>

      {authenticated && !bannerDismissed && balances.USDC?.isZero() && (
        <div
          className="flex items-center justify-between gap-3 rounded-2xl p-3"
          style={{ background: 'var(--surface-muted)' }}
        >
          <p className="text-xs text-pretty" style={{ color: 'var(--ink-2)' }}>
            New here? Your wallet is empty. Add USDC to pay fees or send money.
          </p>
          <div className="flex shrink-0 items-center gap-1">
            <AddFundsButton />
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => setBannerDismissed(true)}
              className="flex size-9 items-center justify-center rounded-full"
              style={{ color: 'var(--subtle)' }}
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}

      {!authenticated ? (
        <div className="space-y-3">
          <Notice>Log in so the payment goes to your own wallet.</Notice>
          <button type="button" className="btn-primary" disabled={!ready} onClick={login}>
            Log in with email
          </button>
        </div>
      ) : (
        <>
          <AmountField
            label="Amount"
            value={amount}
            onChange={(v) => {
              setAmount(v)
              setRequest(null)
            }}
            decimals={6}
            error={touched ? error : undefined}
            right={
              <span className="flex items-center gap-2 text-sm font-bold">
                <TokenUSDC variant="branded" size={24} /> USDC
              </span>
            }
          />

          <label className="block">
            <span className="mb-1.5 flex items-center justify-between text-xs font-semibold" style={{ color: 'var(--ink-2)' }}>
              <span>Note (optional)</span>
              <span className="font-medium tabular-nums" style={{ color: 'var(--subtle)' }}>
                {note.length}/{NOTE_MAX}
              </span>
            </span>
            <input
              className="field"
              value={note}
              maxLength={NOTE_MAX}
              onChange={(e) => {
                setNote(e.target.value)
                setRequest(null)
              }}
              placeholder="e.g. Logo design"
              autoComplete="off"
            />
          </label>

          <div className="rounded-2xl p-3 text-xs text-pretty" style={{ background: 'var(--surface-muted)', color: 'var(--ink-2)' }}>
            Payments go to your wallet{' '}
            <span className="mono">{address ? `${address.slice(0, 6)}...${address.slice(-4)}` : '...'}</span> on {arc.name}.
          </div>

          <button type="button" className="btn-primary flex items-center justify-center gap-2" disabled={!address} onClick={generate}>
            <Link2 className="size-4" /> Generate link
          </button>

          {link && request && (
            <div className="glass-inner space-y-3 rounded-3xl p-4">
              <div>
                <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
                  Payment link for {request.amount} USDC
                  {request.note ? ` (${request.note})` : ''}
                </div>
                <p className="mono mt-1 break-all text-xs">{link}</p>
              </div>
              <div className="flex justify-center rounded-2xl bg-white p-3">
                <QRCodeSVG value={link} size={144} level="M" />
              </div>
              <div className="flex gap-2">
                <button type="button" className="btn-primary flex flex-1 items-center justify-center gap-2" onClick={() => void copy()}>
                  {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                  {copied ? 'Copied' : 'Copy link'}
                </button>
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost inline-flex items-center gap-1.5 no-underline"
                  style={{ display: 'inline-flex', alignItems: 'center' }}
                >
                  Preview <ExternalLink className="size-4" />
                </a>
              </div>
            </div>
          )}

          {!base && request && <Notice>Preparing your link...</Notice>}
          <Notice tone="warn">This link takes real USDC on mainnet. Anyone with the link can pay you, and payments cannot be reversed.</Notice>
        </>
      )}
    </section>
  )
}
