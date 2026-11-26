import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, Check, Loader2, XCircle } from 'lucide-react'
import { TokenUSDC } from '@web3icons/react'
import { Header } from '@/components/Header'
import { ActionGate } from '@/components/shared/ActionGate'
import { AddFundsButton } from '@/components/shared/AddFundsButton'
import { NetworkBadge } from '@/components/shared/NetworkBadge'
import { Notice } from '@/components/shared/Notice'
import { TxLink } from '@/components/shared/TxLink'
import { useAuth } from '@/hooks/useAuth'
import { useTokenBalances } from '@/hooks/useTokenBalances'
import { useTokenTransfer } from '@/hooks/useTokenTransfer'
import { parsePaymentRequest } from '@/lib/paymentRequest'
import { buildTxExplorerUrl, requireChain } from '@/onchain-facts'
import { Amount } from '@/onchain-money'
import { ARC_MAINNET_ID, getToken } from '@/config/tokens'

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh px-4 pb-24 pt-5">
      <main className="mx-auto flex max-w-md flex-col gap-4">
        <Header />
        {children}
      </main>
    </div>
  )
}

export default function PayPage() {
  const [params] = useSearchParams()
  const parsed = parsePaymentRequest(params)

  const arc = requireChain(ARC_MAINNET_ID)
  const usdc = getToken('USDC')
  const { address, authenticated } = useAuth()
  const { balances } = useTokenBalances()
  const { transfer, hash, isPending, isConfirmed, isReverted, errorMessage } = useTokenTransfer()

  if (!parsed.ok) {
    return (
      <Shell>
        <section className="glass-card space-y-3 rounded-3xl p-5">
          <h2 className="display text-xl font-semibold">Invalid payment link</h2>
          <Notice tone="danger">{parsed.error}</Notice>
          <p className="text-sm" style={{ color: 'var(--muted)' }}>
            Ask the person who sent it for a new link.
          </p>
          <Link to="/" className="btn-ghost inline-flex items-center no-underline" style={{ display: 'inline-flex', alignItems: 'center' }}>
            Go to wallet
          </Link>
        </section>
      </Shell>
    )
  }

  const { to, amount, note } = parsed.value
  const amountValue = Amount.parse(amount, usdc.decimals)
  const balance = balances.USDC
  const short = `${to.slice(0, 6)}...${to.slice(-4)}`
  const isSelf = Boolean(address) && address?.toLowerCase() === to.toLowerCase()
  const insufficient = authenticated && balance ? balance.lt(amountValue) : false

  if (hash) {
    return (
      <Shell>
        <section className="glass-card rounded-3xl p-5">
          <div
            className="mb-4 flex size-14 items-center justify-center rounded-full"
            style={{ background: isReverted ? 'rgba(186,43,76,0.12)' : 'rgba(26,128,71,0.12)' }}
          >
            {isReverted ? (
              <XCircle className="size-6" style={{ color: 'var(--danger)' }} />
            ) : isConfirmed ? (
              <Check className="size-6" style={{ color: 'var(--success)' }} />
            ) : (
              <Loader2 className="size-6 animate-spin" style={{ color: 'var(--muted)' }} />
            )}
          </div>
          <h2 className="display text-2xl font-bold">{isReverted ? 'Payment failed' : isConfirmed ? 'Payment sent' : 'Sending payment...'}</h2>
          <p className="mt-1 text-sm text-pretty" style={{ color: 'var(--muted)' }}>
            {isReverted
              ? 'The transaction reverted onchain. No USDC was sent.'
              : isConfirmed
                ? `You paid ${amount} USDC to ${short}. You can close this page.`
                : 'Waiting for network confirmation.'}
          </p>
          <p className="mono mt-3 break-all text-xs" style={{ color: 'var(--subtle)' }}>
            {hash}
          </p>
          <TxLink href={buildTxExplorerUrl(ARC_MAINNET_ID, hash)} />
        </section>
      </Shell>
    )
  }

  return (
    <Shell>
      <section className="glass-card space-y-4 rounded-3xl p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="display text-xl font-semibold">Payment request</h2>
          <NetworkBadge name={arc.name} />
        </div>

        <div className="glass-inner rounded-3xl p-5">
          <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
            Pay
          </div>
          <div className="flex items-center gap-2">
            <TokenUSDC variant="branded" size={32} />
            <span className="display text-4xl font-bold tabular-nums">{amount}</span>
            <span className="text-lg font-medium" style={{ color: 'var(--subtle)' }}>
              USDC
            </span>
          </div>
          <div className="mt-3 text-xs font-semibold" style={{ color: 'var(--muted)' }}>
            To
          </div>
          <p className="mono break-all text-xs">{to}</p>
          {note && (
            <>
              <div className="mt-3 text-xs font-semibold" style={{ color: 'var(--muted)' }}>
                For
              </div>
              <p className="text-sm">{note}</p>
            </>
          )}
        </div>

        <Notice tone="danger">
          Check the address. Only pay people you trust. This is a mainnet payment with real funds and it cannot be reversed.
        </Notice>

        <Notice>
          If you are new here, you will need to add USDC to your wallet before paying. You can do this on the{' '}
          <Link to="/?tab=bridge" className="font-semibold underline">
            Bridge tab
          </Link>
          .
        </Notice>

        {authenticated && <AddFundsButton variant="ghost" label="Add funds to my wallet" />}

        {isSelf && <Notice tone="warn">This payment is to your own wallet.</Notice>}
        {insufficient && balance && (
          <Notice tone="warn">Your balance is {balance.toFixed(2)} USDC, which is less than this payment.</Notice>
        )}
        {errorMessage && <Notice tone="danger">{errorMessage}</Notice>}

        <ActionGate
          chainId={ARC_MAINNET_ID}
          chainName={arc.name}
          label={`Pay ${amount} USDC`}
          loginLabel="Log in and pay"
          onClick={() => transfer(usdc, to, amountValue)}
          disabled={insufficient}
          loading={isPending}
          loadingLabel="Confirm in wallet..."
        />

        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold no-underline"
          style={{ color: 'var(--accent-hover)' }}
        >
          Open the full wallet <ArrowRight className="size-3" />
        </Link>
      </section>
    </Shell>
  )
}
