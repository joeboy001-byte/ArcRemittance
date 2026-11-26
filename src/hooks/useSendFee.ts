import { useQuery } from '@tanstack/react-query'
import { useAccount, usePublicClient } from 'wagmi'
import { erc20Abi, isAddress, parseGwei, type Address } from 'viem'
import { Amount, gasTokenDecimalsFor, gasTokenToUsdc } from '@/onchain-money'
import { ARC_MAINNET_ID, type WalletToken } from '@/config/tokens'

/** Arc enforces a 20 Gwei floor on maxFeePerGas (docs.arc.io/arc/references/gas-and-fees). */
const MIN_FEE_PER_GAS = parseGwei('20')

/**
 * Estimated network fee of an ERC-20 transfer on Arc, in USDC (6-decimal ERC-20 view).
 * Gas is paid in USDC on Arc, so the fee comes straight from gas used times gas price.
 * The estimate uses a 1-unit transfer: gas barely depends on the amount.
 */
export function useSendFee(token: WalletToken, recipient: string) {
  const { address } = useAccount()
  const client = usePublicClient({ chainId: ARC_MAINNET_ID })

  return useQuery({
    queryKey: ['send-fee', token.symbol, address, isAddress(recipient) ? recipient : 'self'],
    enabled: Boolean(client && address),
    refetchInterval: 15_000,
    retry: 1,
    queryFn: async (): Promise<Amount> => {
      if (!client || !address) throw new Error('Not ready')
      const to: Address = isAddress(recipient) ? recipient : address
      const [gas, gasPrice] = await Promise.all([
        client.estimateContractGas({
          address: token.address,
          abi: erc20Abi,
          functionName: 'transfer',
          args: [to, 1n],
          account: address,
        }),
        client.getGasPrice(),
      ])
      const price = gasPrice > MIN_FEE_PER_GAS ? gasPrice : MIN_FEE_PER_GAS
      const nativeFee = Amount.fromRaw(gas * price, gasTokenDecimalsFor(ARC_MAINNET_ID))
      // Round up so a "Max" send never leaves the fee short.
      return gasTokenToUsdc(ARC_MAINNET_ID, nativeFee, 'trunc').add(Amount.fromRaw(1n, 6))
    },
  })
}
