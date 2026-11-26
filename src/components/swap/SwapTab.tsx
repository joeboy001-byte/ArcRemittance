import { useEffect, useState } from 'react'
import { useAccount } from 'wagmi'
import type { SwapEstimate, SwapResult } from '@circle-fin/app-kit'
import { ArrowDown, Check, Loader2, XCircle } from 'lucide-react'
import { ActionGate } from '@/components/shared/ActionGate'
import { AmountField } from '@/components/shared/AmountField'
import { InfoRow } from '@/components/shared/InfoRow'
import { NetworkBadge } from '@/components/shared/NetworkBadge'
import { Notice } from '@/components/shared/Notice'
import { TokenSelect } from '@/components/shared/TokenSelect'
import { TxLink } from '@/components/shared/TxLink'
import { useAmountInput } from '@/hooks/useAmountInput'
import { useTokenBalances } from '@/hooks/useTokenBalances'
import { describeError, getAdapter, getKit } from '@/lib/appkit'
import { requireChain } from '@/onchain-facts'
import { ARC_MAINNET_ID, getToken, type TokenSymbol } from '@/config/tokens'

const SLIPPAGE_OPTIONS = [
  { bps: 50, label: '0.5%' },
  { bps: 100, label: '1%' },
  { bps: 300, label: '3%' },
]
const LARGE_AMOUNT = 100

interface QuoteState {
  key: string
  estimate?: SwapEstimate
  error?: string
}

function formatRate(amountIn: string, amountOut: string): string | null {
  const a = Number(amountIn)
  const b = Number(amountOut)
  if (!a || !b) return null
  return (b / a).toLocaleString('en-US', { maximumSignificantDigits: 6 })
}

export function SwapTab() {
  const { address, connector, chainId } = useAccount()
  const chain = requireChain(ARC_MAINNET_ID)
  const { balances, refetch } = useTokenBalances()

  const [tokenIn, setTokenIn] = useState<TokenSymbol>('USDC')
  const [tokenOut, setTokenOut] = useState<TokenSymbol>('EURC')
  const [amount, setAmount] = useState('')
  const [slippageBps, setSlippageBps] = useState(100)
  const [quote, setQuote] = useState<QuoteState | null>(null)
  const [swapping, setSwapping] = useState(false)
  const [swapError, setSwapError] = useState<string | null>(null)
  const [result, setResult] = useState<SwapResult | null>(null)

  const inToken = getToken(tokenIn)
  const outToken = getToken(tokenOut)
  const { parsed, error: amountError } = useAmountInput(amount, inToken.decimals, balances[tokenIn])

  const onArc = chainId === ARC_MAINNET_ID
  const ready = Boolean(connector && address && onArc && parsed && !amountError && !result)
  const key = `${address}:${tokenIn}:${tokenOut}:${parsed?.toString() ?? ''}:${slippageBps}`
  const amountText = parsed?.toString() ?? ''

  // Fetch a fresh quote shortly after the inputs settle. Nothing is executed here.
  useEffect(() => {
    if (!ready || !connector) return
    const ctrl = new AbortController()
    const timer = setTimeout(() => {
      void (async () => {
        try {
          const [kit, adapter] = await Promise.all([getKit(), getAdapter(connector)])
          const estimate = await kit.estimateSwap({
            from: { adapter, chain: 'Arc' },
            tokenIn: inToken.kitSymbol,
            tokenOut: outToken.kitSymbol,
            amountIn: amountText,
            config: { slippageBps },
          })
          if (!ctrl.signal.aborted) setQuote({ key, estimate })
        } catch (err) {
          if (!ctrl.signal.aborted) setQuote({ key, error: describeError(err) ?? 'Could not get a quote.' })
        }
      })()
    }, 600)
    return () => {
      ctrl.abort()
      clearTimeout(timer)
    }
  }, [ready, connector, key, inToken.kitSymbol, outToken.kitSymbol, amountText, slippageBps])

  const current = quote?.key === key ? quote : null
  const estimate = current?.estimate
  const quoting = ready && !current

  const pickIn = (s: TokenSymbol) => {
    if (s === tokenOut) setTokenOut(tokenIn)
    setTokenIn(s)
  }
  const pickOut = (s: TokenSymbol) => {
    if (s === tokenIn) setTokenIn(tokenOut)
    setTokenOut(s)
  }
  const flip = () => {
    setTokenIn(tokenOut)
    setTokenOut(tokenIn)
    setAmount('')
  }

  const swap = async () => {
    if (!estimate || !connector || !parsed) return
    setSwapping(true)
    setSwapError(null)
    try {
      const [kit, adapter] = await Promise.all([getKit(), getAdapter(connector)])
      const res = await kit.swap({
        from: { adapter, chain: 'Arc' },
        tokenIn: inToken.kitSymbol,
        tokenOut: outToken.kitSymbol,
        amountIn: amountText,
        config: { slippageBps },
      })
      setResult(res)
      void refetch()
    } catch (err) {
      setSwapError(describeError(err))
    } finally {
      setSwapping(false)
    }
  }

  const restart = () => {
    setResult(null)
    setQuote(null)
    setAmount('')
    setSwapError(null)
  }

  const fees = estimate?.fees ?? []
  const gasFee = fees.find((f) => f.type === 'gas' && f.amount)
  const serviceFees = fees.filter((f) => f.type !== 'gas' && f.amount)
  const gasLabel = gasFee
    ? `~${gasFee.amount} ${gasFee.token === 'NATIVE' ? 'USDC' : gasFee.token}`
    : 'Shown in your wallet'
  const rate = estimate ? formatRate(amountText, estimate.estimatedOutput.amount) : null
  const large = parsed && tokenIn !== 'cirBTC' && Number(amountText) >= LARGE_AMOUNT

  if (result) {
    const done = result.progress.status === 'DONE'
    const failed = result.progress.status === 'FAILED' || result.progress.status === 'NOT_FOUND'
    return (
      <section className="glass-card rounded-3xl p-5">
        <div
          className="mb-4 flex size-14 items-center justify-center rounded-full"
          style={{ background: failed ? 'rgba(186,43,76,0.12)' : 'rgba(26,128,71,0.12)' }}
        >
          {failed ? (
            <XCircle className="size-6" style={{ color: 'var(--danger)' }} />
          ) : done ? (
            <Check className="size-6" style={{ color: 'var(--success)' }} />
          ) : (
            <Loader2 className="size-6 animate-spin" style={{ color: 'var(--muted)' }} />
          )}
        </div>
        <h2 className="display text-2xl font-bold">{failed ? 'Swap failed' : done ? 'Swap complete' : 'Swap submitted'}</h2>
        <p className="mt-1 text-sm text-pretty" style={{ color: 'var(--muted)' }}>
          {done && result.amountOut
            ? `You swapped ${result.amountIn} ${tokenIn} for ${result.amountOut} ${tokenOut}.`
            : failed
              ? 'The swap did not complete. Check the explorer for details.'
              : 'Your swap was sent. Balances update once it confirms.'}
        </p>
        {result.explorerUrl && <TxLink href={result.explorerUrl} />}
        <button type="button" className="btn-primary mt-3" onClick={restart}>
          New swap
        </button>
      </section>
    )
  }

  return (
    <section className="glass-card space-y-4 rounded-3xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="display text-xl font-semibold">Swap</h2>
          <p className="mt-0.5 text-sm" style={{ color: 'var(--muted)' }}>
            Trade between USDC, EURC and cirBTC.
          </p>
        </div>
        <NetworkBadge name={chain.name} />
      </div>

      <Notice tone="warn">This uses real funds on mainnet. Start with a small amount.</Notice>

      <div className="relative space-y-2">
        <AmountField
          label="You pay"
          value={amount}
          onChange={setAmount}
          decimals={inToken.decimals}
          error={amountError}
          right={<TokenSelect value={tokenIn} onChange={pickIn} balances={balances} label="Pay token" />}
          footer={
            <>
              <span>
                {balances[tokenIn] ? `Balance: ${balances[tokenIn]?.toFixed(inToken.displayDigits)} ${tokenIn}` : 'Connect to see balance'}
              </span>
              <button
                type="button"
                disabled={!balances[tokenIn] || balances[tokenIn]?.isZero()}
                onClick={() => {
                  const b = balances[tokenIn]
                  if (b) setAmount(b.toString())
                }}
                className="min-h-[44px] px-1 text-xs font-bold disabled:opacity-40"
                style={{ color: 'var(--accent-hover)' }}
              >
                Max
              </button>
            </>
          }
        />
        <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
          <button
            type="button"
            onClick={flip}
            aria-label="Flip tokens"
            className="flex size-10 items-center justify-center rounded-full"
            style={{ background: 'var(--accent)', color: '#fff', border: '3px solid #fff' }}
          >
            <ArrowDown className="size-4" />
          </button>
        </div>
        <AmountField
          label="You receive (estimate)"
          value={estimate ? estimate.estimatedOutput.amount : ''}
          readOnly
          decimals={outToken.decimals}
          placeholder={quoting ? 'Getting quote...' : '0.00'}
          right={<TokenSelect value={tokenOut} onChange={pickOut} balances={balances} label="Receive token" />}
        />
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold" style={{ color: 'var(--ink-2)' }}>
          Max slippage
        </span>
        <div className="flex gap-1.5">
          {SLIPPAGE_OPTIONS.map((o) => (
            <button
              key={o.bps}
              type="button"
              className="chip"
              data-selected={slippageBps === o.bps}
              onClick={() => setSlippageBps(o.bps)}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      {(estimate || quoting) && (
        <div className="divide-y rounded-2xl px-4" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
          <InfoRow label="Rate">{estimate && rate ? `1 ${tokenIn} ≈ ${rate} ${tokenOut}` : '...'}</InfoRow>
          <InfoRow label="Minimum received" hint={`After ${slippageBps / 100}% slippage`}>
            {estimate ? `${estimate.stopLimit.amount} ${tokenOut}` : '...'}
          </InfoRow>
          <InfoRow label="Network fee" hint="Gas on Arc is paid in USDC">
            {estimate ? gasLabel : '...'}
          </InfoRow>
          {serviceFees.map((f, i) => (
            <InfoRow key={`${f.type}-${i}`} label={f.type === 'provider' ? 'Provider fee' : 'Swap fee'}>
              {f.amount} {f.token}
            </InfoRow>
          ))}
        </div>
      )}

      {current?.error && <Notice tone="danger">{current.error}</Notice>}
      {swapError && <Notice tone="danger">{swapError}</Notice>}
      {large && <Notice tone="warn">This is a large amount for a first test. Consider swapping less first.</Notice>}
      <Notice>
        Swaps are routed through a third-party aggregator or Circle, which may change by route. Their terms apply.
      </Notice>

      <ActionGate
        chainId={ARC_MAINNET_ID}
        chainName={chain.name}
        label={amount ? `Swap ${tokenIn} to ${tokenOut}` : 'Enter an amount'}
        onClick={() => void swap()}
        disabled={!estimate || Boolean(amountError)}
        loading={swapping}
        loadingLabel="Confirm in wallet..."
      />
    </section>
  )
}
