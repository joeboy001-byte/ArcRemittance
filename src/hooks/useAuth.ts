import { usePrivy } from '@privy-io/react-auth'
import { useAccount } from 'wagmi'

/** Privy login state plus the embedded wallet address that wagmi is connected to. */
export function useAuth() {
  const { ready, authenticated, login, logout, user } = usePrivy()
  const { address, isConnected } = useAccount()

  return {
    ready,
    authenticated,
    login,
    logout,
    /** Embedded wallet address. wagmi's value wins, Privy's is the fallback while wagmi syncs. */
    address: address ?? (authenticated ? (user?.wallet?.address as `0x${string}` | undefined) : undefined),
    /** True once wagmi has a connected wallet, which every onchain action needs. */
    isConnected,
    email: user?.email?.address,
    /** Privy ID of the embedded wallet, needed to attach a deposit address to it. */
    walletId: user?.wallet?.walletClientType === 'privy' ? (user.wallet.id ?? undefined) : undefined,
  }
}
