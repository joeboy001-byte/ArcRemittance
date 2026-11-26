export type BillCategory = 'airtime' | 'tv' | 'internet'

/** What the user filled in. */
export interface BillRequest {
  category: BillCategory
  providerId: string
  /** Phone number, smartcard number, or Starlink account ID or email. */
  account: string
  /** Decimal naira string, for example "1000" or "1500.50". */
  amountNgn: string
}

/** A request plus the USDC it is worth at the rate the user was shown. */
export interface BillQuote extends BillRequest {
  /** Decimal USDC string, rounded up to 6 decimals. */
  amountUsdc: string
  /** Naira per 1 USDC used for the quote. */
  rate: number
}

export interface BillReceipt extends BillQuote {
  reference: string
  providerName: string
  /** ISO timestamp. */
  createdAt: string
  /** True while the receipt comes from the mock provider. */
  demo: boolean
}

/**
 * Anything that can fulfil a bill. The mock in `billsApi.ts` implements it today.
 * A real VTPass or Reloadly adapter only has to implement this one method.
 */
export interface BillsProvider {
  purchase(quote: BillQuote): Promise<BillReceipt>
}
