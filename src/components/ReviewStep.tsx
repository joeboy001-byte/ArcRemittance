import { useAccount, useSwitchChain } from 'wagmi'
import { isAddress } from 'viem'
import { useAuth } from '@/hooks/useAuth'
import { AlertTriangle, ArrowLeft, Loader2, Pencil, ShieldCheck } from 'lucide-react'
import { useSendUsdc } from '@/hooks/useSendUsdc'
import { parseAmount } from '@/onchain-money'
import { SETTLEMENT_ADDRESS, TARGET_CHAIN, TARGET_CHAIN_ID } from '@/config/remittance'
import { normaliseAmount } from '@/lib/validation'
import { requestPayout } from '@/lib/payout/payoutApi'
import { COUNTRIES, formatLocal, usdcToLocal } from '@/config/countries'
import type { RecipientDetails, SubmittedPayment } from '@/types'

interface Props {
  details: RecipientDetails
  onEdit: (step: number) => void
  onBack: () => void
  onSubmitted: (payment: SubmittedPayment) => void
}

function Row({ label, children, onEdit }: { label: string; children: React.ReactNode; onEdit?: () => void }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <span className="pt-0.5 text-xs" style={{ color: 'var(--muted)' }}>
        {label}
      </span>
      <div className="flex items-start gap-2 text-right">
        <div className="text-sm font-medium">{children}</div>
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${label}`}
            className="-m-2 flex size-9 items-center justify-center rounded-full"
            style={{ color: 'var(--accent-hover)' }}
          >
            <Pencil className="size-3.5" />
          </button>
        )}
      </div>
    </div>
  )
}

export function ReviewStep({ details, onEdit, onBack, onSubmitted }: Props) {
  const { chainId } = useAccount()
  const { address, isConnected, ready, authenticated, login } = useAuth()
  const { switchChain, isPending: isSwitching } = useSwitchChain()
  const { send, isPending, errorMessage } = useSendUsdc()

  const settlementReady = isAddress(SETTLEMENT_ADDRESS)
  const wrongChain = isConnected && chainId !== TARGET_CHAIN_ID
  const amount = normaliseAmount(details.amount)
  const country = COUNTRIES[details.country]
  const local = usdcToLocal(amount, details.country)
  const isMomo = details.method === 'mobile_money'

  const submit = () => {
    if (!settlementReady || !isConnected || wrongChain) return
    send(parseAmount(TARGET_CHAIN_ID, details.amount), (hash) => {
      const payment: SubmittedPayment = {
        ...details,
        bankName: details.bankName.trim(),
        accountName: details.accountName.trim(),
        amount,
        hash,
      }
      // The USDC transfer is done. Hand the payout details to the (mock) payout service.
      void requestPayout({
        country: payment.country,
        currency: country.currency,
        method: payment.method,
        institution: payment.bankName,
        accountNumber: payment.accountNumber,
        accountName: payment.accountName,
        amountUsdc: amount,
        amountLocal: local ?? '',
        txHash: hash,
        createdAt: new Date().toISOString(),
      })
      onSubmitted(payment)
    })
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="display text-xl font-semibold">Review and send</h2>
        <p className="mt-0.5 text-sm text-pretty" style={{ color: 'var(--muted)' }}>
          Check the details carefully. Blockchain payments cannot be reversed.
        </p>
      </div>

      <div className="glass-inner rounded-3xl p-5">
        <span className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
          You send
        </span>
        <div className="flex items-baseline gap-1.5">
          <span className="display text-4xl font-bold tabular-nums">{amount}</span>
          <span className="text-lg font-medium" style={{ color: 'var(--subtle)' }}>
            USDC
          </span>
        </div>
        {local && (
          <div className="mt-1 text-sm tabular-nums" style={{ color: 'var(--muted)' }}>
            Recipient gets about {formatLocal(local, details.country)} {country.currency}
          </div>
        )}
        {local && (
          <div className="mt-1 text-sm tabular-nums" style={{ color: 'var(--muted)' }}>
            Recipient gets about {formatLocal(local, details.country)} {country.currency}
          </div>
        )}
        <div className="mt-3 divide-y" style={{ borderColor: 'var(--border)' }}>
          <Row label="Country" onEdit={() => onEdit(0)}>
            {country.name}
          </Row>
          <Row label={isMomo ? 'Mobile money' : 'Bank'}>{details.bankName}</Row>
          <Row label={isMomo ? 'Mobile money number' : 'Account number'}>
            <span className="mono tabular-nums">{details.accountNumber}</span>
          </Row>
          <Row label="Account name">{details.accountName}</Row>
          <Row label="Network">{TARGET_CHAIN.name}</Row>
          <Row label="From wallet">
            <span className="mono text-xs">{address ? `${address.slice(0, 6)}...${address.slice(-4)}` : 'Not connected'}</span>
          </Row>
        </div>
        <button
          type="button"
          onClick={() => onEdit(1)}
          className="mt-1 min-h-[44px] text-xs font-semibold"
          style={{ color: 'var(--accent-hover)' }}
        >
          Change amount
        </button>
      </div>

      {!settlementReady ? (
        <div
          className="flex items-start gap-2 rounded-2xl p-3 text-xs"
          style={{ background: 'rgba(138,90,0,0.08)', color: 'var(--warn)' }}
          role="status"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span className="text-pretty">
            Receiving address not set. Add your wallet to <span className="mono">SETTLEMENT_ADDRESS</span> in{' '}
            <span className="mono">src/config/remittance.ts</span> to enable payments.
          </span>
        </div>
      ) : (
        <div className="flex items-start gap-2 text-xs" style={{ color: 'var(--muted)' }}>
          <ShieldCheck className="mt-0.5 size-4 shrink-0" style={{ color: 'var(--success)' }} />
          <span className="text-pretty">
            Your wallet will ask you to approve one USDC transfer. Recipient details stay in your browser.
          </span>
        </div>
      )}

      {errorMessage && (
        <p className="text-sm" style={{ color: 'var(--danger)' }} role="alert">
          {errorMessage}
        </p>
      )}

      <div className="flex gap-2">
        <button type="button" className="btn-ghost flex items-center gap-1.5" onClick={onBack} aria-label="Back">
          <ArrowLeft className="size-4" />
        </button>
        {!authenticated ? (
          <button type="button" className="btn-primary flex-1" disabled={!ready} onClick={login}>
            Log in to send
          </button>
        ) : !isConnected ? (
          <button type="button" className="btn-primary flex-1" disabled>
            Preparing your wallet...
          </button>
        ) : wrongChain ? (
          <button
            type="button"
            className="btn-primary flex-1"
            disabled={isSwitching}
            onClick={() => switchChain({ chainId: TARGET_CHAIN_ID })}
          >
            {isSwitching ? 'Switching...' : `Switch to ${TARGET_CHAIN.name}`}
          </button>
        ) : (
          <button type="button" className="btn-primary flex-1" disabled={isPending || !settlementReady} onClick={submit}>
            {isPending ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="size-4 animate-spin" /> Confirm in wallet...
              </span>
            ) : (
              `Send ${amount} USDC`
            )}
          </button>
        )}
      </div>
    </div>
  )
}
