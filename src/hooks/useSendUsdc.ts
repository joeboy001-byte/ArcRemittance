import { useWriteContract } from 'wagmi'
import { erc20Abi, type Address, type Hex } from 'viem'
import type { Amount } from '@/onchain-money'
import { SETTLEMENT_ADDRESS, TARGET_CHAIN_ID, USDC_ADDRESS } from '@/config/remittance'

/** Maps a wallet or RPC error to plain language. Rejection is not an error. */
export function parseSendError(error: unknown): string | null {
  const message = (error instanceof Error ? error.message : typeof error === 'string' ? error : '').toLowerCase()
  if (!message) return null
  if (message.includes('user rejected') || message.includes('user denied')) return null
  if (message.includes('insufficient funds') || message.includes('exceeds balance')) {
    return 'Insufficient balance. Get test USDC from the sidebar and try again.'
  }
  if (message.includes('reverted')) return 'The transaction failed. Please try again.'
  if (message.includes('network') || message.includes('timeout')) {
    return 'Network issue. Check your connection and try again.'
  }
  return 'Something went wrong. Please try again.'
}

export function useSendUsdc() {
  const { writeContract, isPending, error, reset } = useWriteContract()

  const send = (amount: Amount, onSubmitted: (hash: Hex) => void) => {
    writeContract(
      {
        address: USDC_ADDRESS,
        abi: erc20Abi,
        functionName: 'transfer',
        args: [SETTLEMENT_ADDRESS as Address, amount.raw],
        chainId: TARGET_CHAIN_ID,
      },
      { onSuccess: onSubmitted },
    )
  }

  return { send, isPending, errorMessage: parseSendError(error), reset }
}
