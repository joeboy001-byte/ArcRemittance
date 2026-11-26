import { useAccount, useSwitchChain } from 'wagmi'
import { Loader2 } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

interface Props {
  /** Chain the action must run on. */
  chainId: number
  chainName: string
  label: string
  onClick: () => void
  disabled?: boolean
  loading?: boolean
  loadingLabel?: string
  /** Text of the login button shown before the user is signed in. */
  loginLabel?: string
}

/** One primary button that walks the user through connect, network switch, then the action itself. */
export function ActionGate({
  chainId,
  chainName,
  label,
  onClick,
  disabled,
  loading,
  loadingLabel,
  loginLabel = 'Log in with email',
}: Props) {
  const { chainId: walletChainId } = useAccount()
  const { ready, authenticated, login, isConnected } = useAuth()
  const { switchChain, isPending } = useSwitchChain()

  if (!authenticated) {
    return (
      <button type="button" className="btn-primary" disabled={!ready} onClick={login}>
        {loginLabel}
      </button>
    )
  }

  if (!isConnected) {
    return (
      <button type="button" className="btn-primary" disabled>
        <span className="flex items-center justify-center gap-2">
          <Loader2 className="size-4 animate-spin" /> Preparing your wallet...
        </span>
      </button>
    )
  }

  if (walletChainId !== chainId) {
    return (
      <button
        type="button"
        className="btn-primary"
        disabled={isPending}
        onClick={() => switchChain({ chainId: chainId })}
      >
        {isPending ? 'Switching...' : `Switch to ${chainName}`}
      </button>
    )
  }

  return (
    <button type="button" className="btn-primary" disabled={disabled || loading} onClick={onClick}>
      {loading ? (
        <span className="flex items-center justify-center gap-2">
          <Loader2 className="size-4 animate-spin" /> {loadingLabel ?? 'Working...'}
        </span>
      ) : (
        label
      )}
    </button>
  )
}
