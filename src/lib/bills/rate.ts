import { Amount, AmountError, parseUnitsExact } from '@/onchain-money'

/**
 * DEMO RATE: naira per 1 USDC.
 * TODO: replace with a live rate (your payout partner's quote or an FX feed) before
 * charging real money. Keep it returning a whole number, or change `ngnToUsdc` below.
 */
export const MOCK_NGN_PER_USDC = 1500

export function getNgnPerUsdc(): number {
  return MOCK_NGN_PER_USDC
}

const NGN_DECIMALS = 2
const USDC_DECIMALS = 6

/** True when the string is a valid naira amount with at most 2 decimals. */
export function parseNgn(value: string): bigint | undefined {
  try {
    return parseUnitsExact(value, NGN_DECIMALS)
  } catch (err) {
    if (err instanceof AmountError) return undefined
    throw err
  }
}

/**
 * Converts naira to USDC with integer math, rounding UP to 6 decimals so the user
 * never pays less than the bill is worth.
 */
export function ngnToUsdc(amountNgn: string, rate: number = getNgnPerUsdc()): Amount | undefined {
  const kobo = parseNgn(amountNgn)
  if (kobo === undefined || kobo <= 0n) return undefined
  const ngnPerUsdcInKobo = BigInt(Math.round(rate * 100))
  const scale = 10n ** BigInt(USDC_DECIMALS)
  const micro = (kobo * scale + ngnPerUsdcInKobo - 1n) / ngnPerUsdcInKobo
  return Amount.fromRaw(micro, USDC_DECIMALS)
}

export function formatNgn(value: number | string): string {
  const n = typeof value === 'string' ? Number(value) : value
  return `₦${n.toLocaleString('en-NG', { maximumFractionDigits: 2 })}`
}
