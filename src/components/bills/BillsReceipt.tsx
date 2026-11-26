import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Copy } from 'lucide-react'
import { Notice } from '@/components/shared/Notice'
import { getCategory } from '@/lib/bills/catalog'
import { formatNgn } from '@/lib/bills/rate'
import type { BillReceipt } from '@/lib/bills/types'

interface Props {
  receipt: BillReceipt
  onReset: () => void
}

function Row({ label, children, mono }: { label: string; children: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <span className="text-xs" style={{ color: 'var(--muted)' }}>
        {label}
      </span>
      <span className={`break-all text-right text-sm font-medium tabular-nums ${mono ? 'mono text-xs' : ''}`}>{children}</span>
    </div>
  )
}

export function BillsReceipt({ receipt, onReset }: Props) {
  const [copied, setCopied] = useState(false)
  const category = getCategory(receipt.category)
  const when = new Date(receipt.createdAt).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })

  const copy = async () => {
    const text = [
      receipt.demo ? 'DEMO RECEIPT (no purchase was made)' : 'Receipt',
      `Reference: ${receipt.reference}`,
      `${category.label}: ${receipt.providerName}`,
      `${category.accountLabel}: ${receipt.account}`,
      `Amount: ${formatNgn(receipt.amountNgn)} (${receipt.amountUsdc} USDC)`,
      `Rate: 1 USDC = ${formatNgn(receipt.rate)}`,
      `Date: ${when}`,
    ].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <motion.div
      className="space-y-4"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
    >
      <div>
        <motion.div
          className="mb-4 flex size-14 items-center justify-center rounded-full"
          style={{ background: 'rgba(26,128,71,0.12)' }}
          initial={{ scale: 0.6 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 18 }}
        >
          <Check className="size-6" style={{ color: 'var(--success)' }} />
        </motion.div>
        <h2 className="display text-2xl font-bold text-balance">{category.successTitle}</h2>
      </div>

      {receipt.demo && (
        <Notice tone="warn">Demo receipt. No {category.noun} was bought and no USDC was charged.</Notice>
      )}

      <div className="glass-inner rounded-3xl px-4 py-1">
        <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
          <Row label="Reference" mono>
            {receipt.reference}
          </Row>
          <Row label={category.label}>{receipt.providerName}</Row>
          <Row label={category.accountLabel}>{receipt.account}</Row>
          <Row label="Amount">{formatNgn(receipt.amountNgn)}</Row>
          <Row label="USDC equivalent">{receipt.amountUsdc} USDC</Row>
          <Row label="Rate used">1 USDC = {formatNgn(receipt.rate)}</Row>
          <Row label="Date">{when}</Row>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <button type="button" className="btn-primary" onClick={onReset}>
          Buy again
        </button>
        <button type="button" className="btn-ghost flex items-center justify-center gap-2" onClick={() => void copy()}>
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          {copied ? 'Receipt copied' : 'Copy receipt'}
        </button>
      </div>
    </motion.div>
  )
}
