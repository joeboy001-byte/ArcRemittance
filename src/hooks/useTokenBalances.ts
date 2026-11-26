import { useAccount, useReadContracts } from 'wagmi'
import { erc20Abi, zeroAddress } from 'viem'
import { Amount } from '@/onchain-money'
import { ARC_MAINNET_ID, TOKENS, type TokenSymbol } from '@/config/tokens'

export type Balances = Partial<Record<TokenSymbol, Amount>>

/** Live ERC-20 balances of the connected wallet on Arc mainnet (USDC shown once, ERC-20 view). */
export function useTokenBalances() {
  const { address } = useAccount()
  const query = useReadContracts({
    contracts: TOKENS.map((token) => ({
      address: token.address,
      abi: erc20Abi,
      functionName: 'balanceOf' as const,
      args: [address ?? zeroAddress] as const,
      chainId: ARC_MAINNET_ID,
    })),
    query: { enabled: Boolean(address), refetchInterval: 10_000 },
  })

  const balances: Balances = {}
  TOKENS.forEach((token, i) => {
    const entry = query.data?.[i]
    if (entry?.status === 'success') {
      balances[token.symbol] = Amount.fromRaw(entry.result, token.decimals)
    }
  })

  return {
    balances,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  }
}
