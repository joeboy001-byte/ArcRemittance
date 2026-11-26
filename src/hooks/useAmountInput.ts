import { useMemo } from 'react'
import { Amount, AmountError } from '@/onchain-money'

/** Parses a typed amount against a token's decimals and (optionally) a balance. */
export function useAmountInput(value: string, decimals: number, balance?: Amount) {
  return useMemo(() => {
    if (!value || value === '.') return { parsed: undefined, error: undefined }
    try {
      const parsed = Amount.parse(value, decimals)
      if (!parsed.isPositive()) return { parsed: undefined, error: 'Amount must be greater than zero.' }
      if (balance && parsed.gt(balance)) {
        return { parsed, error: 'More than your balance.' }
      }
      return { parsed, error: undefined }
    } catch (err) {
      return {
        parsed: undefined,
        error: err instanceof AmountError ? `Use at most ${decimals} decimal places.` : 'Enter a valid amount.',
      }
    }
  }, [value, decimals, balance])
}
