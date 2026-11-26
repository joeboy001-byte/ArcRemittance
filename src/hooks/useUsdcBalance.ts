import { useAccount, useReadContract } from 'wagmi'
import { erc20Abi } from 'viem'
import { Amount, usdcDecimalsFor } from '@/onchain-money'
import { TARGET_CHAIN_ID, USDC_ADDRESS } from '@/config/remittance'

/** Sender's USDC balance (ERC-20 view, the single source of truth on Arc). */
export function useUsdcBalance() {
  const { address } = useAccount()
  const query = useReadContract({
    address: USDC_ADDRESS,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    chainId: TARGET_CHAIN_ID,
    query: { enabled: Boolean(address), refetchInterval: 8000 },
  })

  const balance =
    query.data !== undefined ? Amount.fromRaw(query.data, usdcDecimalsFor(TARGET_CHAIN_ID)) : undefined

  return {
    balance,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  }
}
