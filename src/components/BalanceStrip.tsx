import { TokenUSDC } from '@web3icons/react'
import { AddFundsButton } from '@/components/shared/AddFundsButton'
import { useAuth } from '@/hooks/useAuth'
import { useTokenBalances } from '@/hooks/useTokenBalances'
import { requireChain } from '@/onchain-facts'
import { ARC_MAINNET_ID } from '@/config/tokens'

/** Mainnet USDC balance with an Add funds button. Shown under the header on every tab. */
export function BalanceStrip() {
  const { authenticated } = useAuth()
  const { balances, isLoading, isError } = useTokenBalances()
  const arc = requireChain(ARC_MAINNET_ID)
  const usdc = balances.USDC

  const value = !authenticated || isError ? '--' : isLoading ? '...' : (usdc?.toFixed(2) ?? '--')

  return (
    <section className="glass-card flex items-center justify-between gap-3 rounded-3xl p-4" aria-live="polite">
      <div className="flex items-center gap-3">
        <TokenUSDC variant="branded" size={32} />
        <div>
          <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
            {authenticated ? `Your ${arc.name} balance` : 'Log in to see your balance'}
          </div>
          <div className="flex items-baseline gap-1">
            <span className="display text-2xl font-bold tabular-nums">{value}</span>
            <span className="text-sm font-medium" style={{ color: 'var(--subtle)' }}>
              USDC
            </span>
          </div>
        </div>
      </div>
      <AddFundsButton label={authenticated ? 'Add funds' : 'Log in'} />
    </section>
  )
}
