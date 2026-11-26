import type { CountryCode, CurrencyCode, PayoutMethod } from '@/config/countries'

/** Everything a payout partner needs to pay the recipient. */
export interface PayoutRequest {
  country: CountryCode
  currency: CurrencyCode
  method: PayoutMethod
  /** Bank name, or the mobile money provider when `method` is `mobile_money`. */
  institution: string
  /** Bank account number, or the mobile money number. */
  accountNumber: string
  accountName: string
  amountUsdc: string
  /** Indicative local amount at the demo rate, as a plain decimal string. */
  amountLocal: string
  /** Hash of the USDC transfer that funded this payout. */
  txHash: string
  createdAt: string
}

/**
 * Mock payout request. For now it only logs the request.
 *
 * Do not call a payout partner from the browser: their API keys must stay on a server.
 * When you build the backend, send this object to it (for example POST /api/payouts) and
 * let the server verify the USDC transfer onchain before paying out.
 */
export function requestPayout(request: PayoutRequest): Promise<void> {
  // TODO: Connect to multi-country payout API (e.g., HoneyCoin, Partna)
  console.log('[mock payout request]', request)
  return Promise.resolve()
}
