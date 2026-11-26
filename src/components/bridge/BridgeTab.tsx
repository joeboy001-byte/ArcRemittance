import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useHeadlessCryptoDeposit } from '@privy-io/react-auth'
import { isAddress } from 'viem'
import { QRCodeSVG } from 'qrcode.react'
import { Check, Copy, Loader2, RefreshCw } from 'lucide-react'
import { TokenUSDC } from '@web3icons/react'
import { NetworkBadge } from '@/components/shared/NetworkBadge'
import { Notice } from '@/components/shared/Notice'
import { useAuth } from '@/hooks/useAuth'
import { useTokenBalances } from '@/hooks/useTokenBalances'
import { requireChain } from '@/onchain-facts'
import { ARC_MAINNET_ID } from '@/config/tokens'

/** Privy accepts CAIP-2 chain identifiers for the destination. */
const ARC_CAIP2 = `eip155:${ARC_MAINNET_ID}`

export function BridgeTab() {
  const arc = requireChain(ARC_MAINNET_ID)
  const { ready, authenticated, login, walletId, address } = useAuth()
  const { createCryptoDepositAccount } = useHeadlessCryptoDeposit()
  const { balances } = useTokenBalances()
  const [copied, setCopied] = useState(false)

  // One reusable address that accepts USDC from supported EVM networks and delivers it to
  // the user's Arc wallet. Privy reuses the same address on repeat calls for the same route.
  const deposit = useQuery({
    queryKey: ['deposit-address', walletId, ARC_CAIP2],
    enabled: Boolean(walletId),
    staleTime: Infinity,
    retry: false,
    queryFn: async () => {
      if (!walletId) throw new Error('Wallet not ready')
      const { deposit_accounts } = await createCryptoDepositAccount({
        walletId,
        type: 'inline_route',
        source: { mode: 'include', values: [{ asset: 'usdc' }] },
        destination: { asset: 'usdc', chain: ARC_CAIP2 },
      })
      // The response can include one address per chain family. This wallet is EVM-only.
      const evm = deposit_accounts.find((a) => isAddress(a.deposit_address))
      if (!evm) throw new Error('No EVM deposit address was returned.')
      return evm.deposit_address
    },
  })

  const depositAddress = deposit.data

  const copy = async () => {
    if (!depositAddress) return
    try {
      await navigator.clipboard.writeText(depositAddress)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const usdc = balances.USDC

  return (
    <section className="glass-card space-y-4 rounded-3xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="display text-xl font-semibold">Deposit USDC to Arc</h2>
          <p className="mt-0.5 text-sm" style={{ color: 'var(--muted)' }}>
            One address, no network switching.
          </p>
        </div>
        <NetworkBadge name={arc.name} />
      </div>

      {!authenticated ? (
        <div className="space-y-3">
          <Notice>Log in to get your personal deposit address.</Notice>
          <button type="button" className="btn-primary" disabled={!ready} onClick={login}>
            Log in with email
          </button>
        </div>
      ) : !walletId ? (
        <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--muted)' }}>
          <Loader2 className="size-4 animate-spin" /> Setting up your wallet...
        </div>
      ) : deposit.isLoading ? (
        <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--muted)' }}>
          <Loader2 className="size-4 animate-spin" /> Creating your deposit address...
        </div>
      ) : deposit.isError || !depositAddress ? (
        <div className="space-y-3">
          <Notice tone="danger">
            Could not create a deposit address. Deposit addresses must be enabled for your Privy app, with gas sponsorship
            turned on for the source networks, and Arc must be available as a destination.
            {deposit.error instanceof Error && deposit.error.message ? ` Details: ${deposit.error.message.slice(0, 160)}` : ''}
          </Notice>
          <button type="button" className="btn-ghost flex items-center gap-2" onClick={() => void deposit.refetch()}>
            <RefreshCw className="size-4" /> Try again
          </button>
        </div>
      ) : (
        <>
          <div className="glass-inner flex flex-col items-center gap-4 rounded-3xl p-5">
            <div className="rounded-2xl bg-white p-3">
              <QRCodeSVG value={depositAddress} size={176} level="M" />
            </div>
            <div className="w-full">
              <div className="text-center text-xs font-semibold" style={{ color: 'var(--muted)' }}>
                Your deposit address
              </div>
              <p className="mono mt-1 break-all text-center text-sm">{depositAddress}</p>
            </div>
            <button type="button" className="btn-primary flex items-center justify-center gap-2" onClick={() => void copy()}>
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? 'Copied' : 'Copy address'}
            </button>
          </div>

          <p className="text-sm text-pretty" style={{ color: 'var(--ink-2)' }}>
            Send USDC to this address from any chain (Ethereum, Base, Arbitrum, or any supported network). Your funds will
            automatically arrive in your Arc wallet.
          </p>

          <Notice tone="warn">
            Send only USDC on EVM networks. Other tokens, or Solana, may not arrive. This uses real funds, so start with a
            small test amount.
          </Notice>
        </>
      )}

      <div className="flex items-center justify-between rounded-2xl p-4" style={{ background: 'var(--surface-muted)' }}>
        <div className="flex items-center gap-2">
          <TokenUSDC variant="branded" size={24} />
          <div>
            <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
              Your Arc wallet
            </div>
            <div className="mono text-[11px]" style={{ color: 'var(--subtle)' }}>
              {address ? `${address.slice(0, 6)}...${address.slice(-4)}` : 'Not logged in'}
            </div>
          </div>
        </div>
        <div className="text-right">
          <span className="display text-xl font-bold tabular-nums">{usdc ? usdc.toFixed(2) : '--'}</span>
          <span className="ml-1 text-xs" style={{ color: 'var(--subtle)' }}>
            USDC
          </span>
        </div>
      </div>
    </section>
  )
}
