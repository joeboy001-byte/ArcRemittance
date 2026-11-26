import { useAccount, useSwitchChain } from 'wagmi'
import { TokenUSDC } from '@web3icons/react'
import { useUsdcBalance } from '@/hooks/useUsdcBalance'
import { TARGET_CHAIN, TARGET_CHAIN_ID } from '@/config/remittance'

export function BalanceCard() {
  const { isConnected, chainId } = useAccount()
  const { switchChain, isPending } = useSwitchChain()
  const { balance, isLoading, isError } = useUsdcBalance()
  const wrongChain = isConnected && chainId !== TARGET_CHAIN_ID

  const value = !isConnected || isError ? '--' : isLoading ? '...' : (balance?.toFixed(2) ?? '--')

  const note = !isConnected
    ? 'Connect your wallet to see your balance.'
    : isError
      ? 'Could not load your balance. Retrying.'
      : balance?.isZero()
        ? 'No USDC yet. Tap "Get test USDC" in the sidebar.'
        : null

  return (
    <section className="glass-card flex items-center justify-between gap-3 rounded-3xl p-4" aria-live="polite">
      <div className="flex items-center gap-3">
        <TokenUSDC variant="branded" size={32} />
        <div>
          <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
            Your balance on {TARGET_CHAIN.name}
          </div>
          <div className="flex items-baseline gap-1">
            <span className="display text-2xl font-bold tabular-nums">{value}</span>
            <span className="text-sm font-medium" style={{ color: 'var(--subtle)' }}>
              USDC
            </span>
          </div>
        </div>
      </div>
      {wrongChain ? (
        <button
          type="button"
          className="btn-ghost shrink-0 text-xs"
          disabled={isPending}
          onClick={() => switchChain({ chainId: TARGET_CHAIN_ID })}
        >
          Switch network
        </button>
      ) : (
        note && (
          <p className="max-w-[9.5rem] text-right text-xs text-pretty" style={{ color: 'var(--muted)' }}>
            {note}
          </p>
        )
      )}
    </section>
  )
}
