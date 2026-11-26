import { useState } from 'react'
import { useWaitForTransactionReceipt } from 'wagmi'
import { motion } from 'framer-motion'
import { Check, Copy, ExternalLink, Loader2, XCircle } from 'lucide-react'
import { buildTxExplorerUrl } from '@/onchain-facts'
import { TARGET_CHAIN, TARGET_CHAIN_ID } from '@/config/remittance'
import { COUNTRIES, formatLocal, usdcToLocal } from '@/config/countries'
import type { SubmittedPayment } from '@/types'

interface Props {
  payment: SubmittedPayment
  onReset: () => void
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <span className="text-xs" style={{ color: 'var(--muted)' }}>
        {label}
      </span>
      <span className={`text-right text-sm font-medium tabular-nums ${mono ? 'mono' : ''}`}>{value}</span>
    </div>
  )
}

export function Confirmation({ payment, onReset }: Props) {
  const [copied, setCopied] = useState<'hash' | 'receipt' | null>(null)
  const receipt = useWaitForTransactionReceipt({ hash: payment.hash, chainId: TARGET_CHAIN_ID })

  const country = COUNTRIES[payment.country]
  const local = usdcToLocal(payment.amount, payment.country)
  const isMomo = payment.method === 'mobile_money'
  const failed = receipt.isSuccess && receipt.data.status === 'reverted'
  const confirmed = receipt.isSuccess && receipt.data.status === 'success'
  const txUrl = buildTxExplorerUrl(TARGET_CHAIN_ID, payment.hash)

  const copy = async (kind: 'hash' | 'receipt') => {
    const text =
      kind === 'hash'
        ? payment.hash
        : [
            'Remittance receipt',
            `Amount: ${payment.amount} USDC`,
            ...(local ? [`Recipient gets about: ${formatLocal(local, payment.country)} ${country.currency}`] : []),
            `Country: ${country.name}`,
            `${isMomo ? 'Mobile money provider' : 'Bank'}: ${payment.bankName}`,
            `${isMomo ? 'Mobile money number' : 'Account number'}: ${payment.accountNumber}`,
            `Account name: ${payment.accountName}`,
            `Network: ${TARGET_CHAIN.name}`,
            `Transaction: ${payment.hash}`,
          ].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(kind)
      setTimeout(() => setCopied(null), 1800)
    } catch {
      setCopied(null)
    }
  }

  return (
    <motion.section
      className="glass-card overflow-hidden rounded-3xl"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
    >
      <div className="p-5">
        <motion.div
          className="mb-4 flex size-14 items-center justify-center rounded-full"
          style={{ background: failed ? 'rgba(186,43,76,0.12)' : 'rgba(26,128,71,0.12)' }}
          initial={{ scale: 0.6 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 18 }}
        >
          {failed ? (
            <XCircle className="size-6" style={{ color: 'var(--danger)' }} />
          ) : (
            <Check className="size-6" style={{ color: 'var(--success)' }} />
          )}
        </motion.div>

        <h2 className="display text-2xl font-bold text-balance">
          {failed ? 'Payment failed' : 'Payment submitted'}
        </h2>
        <p className="mt-1 text-sm text-pretty" style={{ color: 'var(--muted)' }}>
          {failed
            ? 'The transaction was reverted onchain. No USDC was sent.'
            : `Payment submitted. Your recipient will receive ${country.currency} shortly.`}
        </p>

        <div className="mt-3 flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--muted)' }}>
          {confirmed ? (
            <span style={{ color: 'var(--success)' }}>Confirmed on {TARGET_CHAIN.name}</span>
          ) : failed ? null : (
            <>
              <Loader2 className="size-3.5 animate-spin" /> Waiting for network confirmation
            </>
          )}
        </div>

        {!failed && (
          <p
            className="mt-4 rounded-2xl p-3 text-xs text-pretty"
            style={{ background: 'var(--surface-muted)', color: 'var(--ink-2)' }}
          >
            Keep your receipt. Share it with the payout team so they know which account to pay.
          </p>
        )}

        <div className="glass-inner mt-4 rounded-2xl p-4">
          <span className="text-xs" style={{ color: 'var(--muted)' }}>
            Transaction hash
          </span>
          <p className="mono mt-1 break-all text-xs" style={{ color: 'var(--ink)' }}>
            {payment.hash}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn-ghost flex items-center gap-1.5" onClick={() => void copy('hash')}>
              {copied === 'hash' ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied === 'hash' ? 'Copied' : 'Copy hash'}
            </button>
            <a
              href={txUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost flex items-center gap-1.5 no-underline"
              style={{ display: 'inline-flex', alignItems: 'center' }}
            >
              View on explorer <ExternalLink className="size-4" />
            </a>
          </div>
        </div>

        <div className="mt-4 divide-y" style={{ borderColor: 'var(--border)' }}>
          <Row label="Amount" value={`${payment.amount} USDC`} />
          {local && <Row label={`Recipient gets (${country.currency})`} value={`about ${formatLocal(local, payment.country)}`} />}
          <Row label="Country" value={country.name} />
          <Row label={isMomo ? 'Mobile money' : 'Bank'} value={payment.bankName} />
          <Row label={isMomo ? 'Mobile money number' : 'Account number'} value={payment.accountNumber} mono />
          <Row label="Account name" value={payment.accountName} />
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t p-5" style={{ borderColor: 'var(--border)' }}>
        <button type="button" className="btn-primary" onClick={onReset}>
          Send another payment
        </button>
        <button type="button" className="btn-ghost" onClick={() => void copy('receipt')}>
          {copied === 'receipt' ? 'Receipt copied' : 'Copy receipt'}
        </button>
      </div>
    </motion.section>
  )
}
