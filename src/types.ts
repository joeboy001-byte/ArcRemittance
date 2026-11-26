import type { CountryCode, PayoutMethod } from '@/config/countries'

export interface RecipientDetails {
  country: CountryCode
  /** Bank account or mobile money (Ghana only). */
  method: PayoutMethod
  /** Bank name, or the mobile money provider when `method` is `mobile_money`. */
  bankName: string
  /** Bank account number, or the mobile money number. */
  accountNumber: string
  accountName: string
  /** Decimal USDC string as entered, e.g. "25.50". */
  amount: string
}

export interface SubmittedPayment extends RecipientDetails {
  hash: `0x${string}`
}
