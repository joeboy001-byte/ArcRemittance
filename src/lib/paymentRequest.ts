import { isAddress, zeroAddress, type Address } from 'viem'
import { AmountError, parseAmount } from '@/onchain-money'
import { ARC_MAINNET_ID } from '@/config/tokens'

export const NOTE_MAX = 80

export interface PaymentRequest {
  to: Address
  /** Normalised decimal USDC string, for example "50" or "12.5". */
  amount: string
  note: string
}

export type ParseResult = { ok: true; value: PaymentRequest } | { ok: false; error: string }

/** Control characters out, whitespace tidied, length capped. The note is only ever rendered as text. */
export function cleanNote(raw: string): string {
  // eslint-disable-next-line no-control-regex
  return raw.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, NOTE_MAX)
}

/** Validates a typed amount. Returns the normalised string or an error message. */
export function validateRequestAmount(raw: string): { amount?: string; error?: string } {
  if (!raw) return { error: 'Enter an amount.' }
  try {
    const parsed = parseAmount(ARC_MAINNET_ID, raw)
    if (!parsed.isPositive()) return { error: 'Amount must be greater than zero.' }
    return { amount: parsed.toString() }
  } catch (err) {
    return { error: err instanceof AmountError ? 'Use at most 6 decimal places.' : 'Enter a valid amount.' }
  }
}

/** Reads and validates the query string of a payment link. Everything in it is untrusted input. */
export function parsePaymentRequest(search: URLSearchParams): ParseResult {
  const to = search.get('to') ?? ''
  if (!isAddress(to) || to.toLowerCase() === zeroAddress) {
    return { ok: false, error: 'The recipient address in this link is missing or invalid.' }
  }
  const { amount, error } = validateRequestAmount(search.get('amount') ?? '')
  if (!amount) return { ok: false, error: `The amount in this link is not valid. ${error ?? ''}`.trim() }
  return { ok: true, value: { to, amount, note: cleanNote(search.get('note') ?? '') } }
}

/** App-relative path of the payment link. Turn it into a full link with the share-link helper. */
export function buildPaymentPath(req: PaymentRequest): string {
  const parts = [`to=${req.to}`, `amount=${encodeURIComponent(req.amount)}`]
  if (req.note) parts.push(`note=${encodeURIComponent(req.note)}`)
  return `/pay?${parts.join('&')}`
}
