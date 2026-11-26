import { AmountError, parseAmount, type Amount } from '@/onchain-money'
import { TARGET_CHAIN_ID } from '@/config/remittance'
import { COUNTRIES } from '@/config/countries'
import type { RecipientDetails } from '@/types'

export type RecipientFields = Pick<RecipientDetails, 'country' | 'method' | 'bankName' | 'accountNumber' | 'accountName'>
export type RecipientErrors = Partial<Record<'bankName' | 'accountNumber' | 'accountName', string>>

export function validateRecipient(v: RecipientFields): RecipientErrors {
  const errors: RecipientErrors = {}
  const country = COUNTRIES[v.country]
  const momo = v.method === 'mobile_money' ? country.momo : undefined

  if (momo) {
    if (!momo.providers.includes(v.bankName)) errors.bankName = 'Choose a mobile money provider.'
    if (!momo.pattern.test(v.accountNumber)) errors.accountNumber = momo.errorText
  } else {
    if (v.bankName.trim().length < 2) errors.bankName = 'Choose or type the recipient bank.'
    const { min, max } = country.bankAccount
    const len = v.accountNumber.length
    if (!/^\d+$/.test(v.accountNumber) || len < min || len > max) {
      errors.accountNumber =
        min === max ? `Account number must be exactly ${min} digits.` : `Account number must be ${min} to ${max} digits.`
    }
  }
  if (v.accountName.trim().length < 3) errors.accountName = 'Enter the account holder full name.'
  return errors
}

/** Returns an error message, or undefined when the amount is valid. */
export function validateAmount(amount: string, balance?: Amount): string | undefined {
  if (!amount) return 'Enter an amount.'
  try {
    const parsed = parseAmount(TARGET_CHAIN_ID, amount)
    if (!parsed.isPositive()) return 'Amount must be greater than zero.'
    if (balance && parsed.gt(balance)) return `That is more than your balance of ${balance.toFixed(2)} USDC.`
    return undefined
  } catch (err) {
    return err instanceof AmountError ? 'Use at most 6 decimal places.' : 'Enter a valid amount.'
  }
}

/** Normalises "25." or "025" into a clean display string. */
export function normaliseAmount(amount: string): string {
  try {
    return parseAmount(TARGET_CHAIN_ID, amount).toString()
  } catch {
    return amount
  }
}
