import { useWaitForTransactionReceipt, useWriteContract } from 'wagmi'
import { erc20Abi, type Address } from 'viem'
import type { Amount } from '@/onchain-money'
import { describeError } from '@/lib/appkit'
import { ARC_MAINNET_ID, type WalletToken } from '@/config/tokens'

/** Transfers an ERC-20 token to any address on Arc mainnet and tracks the receipt. */
export function useTokenTransfer() {
  const { writeContract, data: hash, isPending, error, reset } = useWriteContract()
  const receipt = useWaitForTransactionReceipt({ hash, chainId: ARC_MAINNET_ID })

  const transfer = (token: WalletToken, to: Address, amount: Amount) => {
    writeContract({
      address: token.address,
      abi: erc20Abi,
      functionName: 'transfer',
      args: [to, amount.raw],
      chainId: ARC_MAINNET_ID,
    })
  }

  return {
    transfer,
    reset,
    hash,
    isPending,
    isConfirmed: receipt.isSuccess && receipt.data.status === 'success',
    isReverted: receipt.isSuccess && receipt.data.status === 'reverted',
    errorMessage: error ? describeError(error) : null,
  }
}
