import { useState } from 'react'
import { useAccount, useWaitForTransactionReceipt, useWriteContract } from 'wagmi'
import { erc20Abi, isAddress, zeroAddress } from 'viem'
import { Check, Loader2, XCircle } from 'lucide-react'
import { ActionGate } from '@/components/shared/ActionGate'
import { AmountField } from '@/components/shared/AmountField'
import { InfoRow } from '@/components/shared/InfoRow'
import { NetworkBadge } from '@/components/shared/NetworkBadge'
import { Notice } from '@/components/shared/Notice'
import { TokenSelect } from '@/components/shared/TokenSelect'
import { TxLink } from '@/components/shared/TxLink'
import { useAmountInput } from '@/hooks/useAmountInput'
import { useSendFee } from '@/hooks/useSendFee'
import { useTokenBalances } from '@/hooks/useTokenBalances'
import { describeError } from '@/lib/appkit'
import { buildTxExplorerUrl, requireChain } from '@/onchain-facts'
import { Amount } from '@/onchain-money'
import { ARC_MAINNET_ID, getToken, type TokenSymbol } from '@/config/tokens'

const LARGE_AMOUNT = 100

export function SendTab() {
  const { address } = useAccount()
  const chain = requireChain(ARC_MAINNET_ID)
  const { balances } = useTokenBalances()

  const [symbol, setSymbol] = useState<TokenSymbol>('USDC')
  const [recipient, setRecipient] = useState('')
  const [amount, setAmount] = useState('')
  const [touched, setTouched] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)

  const token = getToken(symbol)
  const balance = balances[symbol]
  const usdcBalance = balances.USDC
  const fee = useSendFee(token, recipient)

  const { writeContract, data: hash, isPending, reset } = useWriteContract()
  const receipt = useWaitForTransactionReceipt({ hash, chainId: ARC_MAINNET_ID })

  const { parsed } = useAmountInput(amount, token.decimals)

  const recipientValid = isAddress(recipient) && recipient.toLowerCase() !== zeroAddress
  const isSelf = Boolean(address) && recipient.toLowerCase() === address?.toLowerCase()
  const feeAmount = fee.data

  // Everything checked against the live balance, including the fee that is paid in USDC.
  const problems = (): string | undefined => {
    if (!amount) return 'Enter an amount.'
    if (!parsed) return 'Enter a valid amount.'
    if (balance && parsed.gt(balance)) return 'More than your balance.'
    if (feeAmount && usdcBalance) {
      const needed = symbol === 'USDC' ? parsed.add(feeAmount) : feeAmount
      if (needed.gt(usdcBalance)) {
        return symbol === 'USDC'
          ? 'Amount plus the network fee is more than your USDC balance.'
          : 'You need a little USDC to pay the network fee.'
      }
    }
    return undefined
  }
  const amountError = problems()

  const fillMax = () => {
    if (!balance) return
    if (symbol === 'USDC') {
      const room = feeAmount ? balance.sub(feeAmount) : balance
      setAmount(room.isPositive() ? room.toString() : '0')
    } else {
      setAmount(balance.toString())
    }
  }

  const send = () => {
    setTouched(true)
    setSendError(null)
    if (!recipientValid || amountError || !parsed) return
    writeContract(
      {
        address: token.address,
        abi: erc20Abi,
        functionName: 'transfer',
        args: [recipient, parsed.raw],
        chainId: ARC_MAINNET_ID,
      },
      { onError: (e) => setSendError(describeError(e)) },
    )
  }

  const restart = () => {
    reset()
    setAmount('')
    setRecipient('')
    setTouched(false)
    setSendError(null)
  }

  const recipientError = touched && !recipientValid ? 'Enter a valid 0x address.' : undefined
  const large = parsed && symbol !== 'cirBTC' && parsed.gte(Amount.parse(String(LARGE_AMOUNT), token.decimals))

  if (hash) {
    const done = receipt.isSuccess && receipt.data.status === 'success'
    const failed = receipt.isSuccess && receipt.data.status === 'reverted'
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
        <h2 className="display text-2xl font-bold">{failed ? 'Transfer failed' : done ? 'Sent' : 'Sending...'}</h2>
        <p className="mt-1 text-sm text-pretty" style={{ color: 'var(--muted)' }}>
          {failed
            ? 'The transaction reverted onchain. Nothing was sent.'
            : done
              ? `${amount} ${symbol} is on its way to ${recipient.slice(0, 6)}...${recipient.slice(-4)}.`
              : 'Waiting for network confirmation.'}
        </p>
        <p className="mono mt-3 break-all text-xs" style={{ color: 'var(--subtle)' }}>
          {hash}
        </p>
        <TxLink href={buildTxExplorerUrl(ARC_MAINNET_ID, hash)} />
        <button type="button" className="btn-primary mt-3" onClick={restart}>
          Send another
        </button>
      </section>
    )
  }

  return (
    <section className="glass-card space-y-4 rounded-3xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="display text-xl font-semibold">Send</h2>
          <p className="mt-0.5 text-sm" style={{ color: 'var(--muted)' }}>
            Send tokens to any address.
          </p>
        </div>
        <NetworkBadge name={chain.name} />
      </div>

      <Notice tone="warn">This uses real funds on mainnet. Start with a small amount and double-check the address.</Notice>

      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--ink-2)' }}>
          Recipient address
        </span>
        <input
          className="field mono text-sm"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value.trim())}
          onBlur={() => setTouched(true)}
          placeholder="0x..."
          autoComplete="off"
          spellCheck={false}
          aria-invalid={Boolean(recipientError)}
        />
        {recipientError && (
          <span className="mt-1.5 block text-xs" style={{ color: 'var(--danger)' }} role="alert">
            {recipientError}
          </span>
        )}
      </label>

      {isSelf && <Notice tone="info">This is your own address.</Notice>}

      <AmountField
        label="Amount"
        value={amount}
        onChange={setAmount}
        decimals={token.decimals}
        error={touched ? amountError : undefined}
        right={<TokenSelect value={symbol} onChange={setSymbol} balances={balances} label="Token" />}
        footer={
          <>
            <span>{balance ? `Balance: ${balance.toFixed(token.displayDigits)} ${symbol}` : 'Connect to see balance'}</span>
            <button
              type="button"
              onClick={fillMax}
              disabled={!balance || balance.isZero()}
              className="min-h-[44px] px-1 text-xs font-bold disabled:opacity-40"
              style={{ color: 'var(--accent-hover)' }}
            >
              Max
            </button>
          </>
        }
      />

      <div className="divide-y rounded-2xl px-4" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
        <InfoRow label="Network fee" hint="Gas on Arc is paid in USDC">
          {fee.isLoading ? '...' : feeAmount ? `~${feeAmount.toFixed(4)} USDC` : 'Unavailable'}
        </InfoRow>
        <InfoRow label="Network">{chain.name}</InfoRow>
      </div>

      {large && <Notice tone="warn">This is a large amount for a first test. Consider sending less first.</Notice>}
      {sendError && <Notice tone="danger">{sendError}</Notice>}

      <ActionGate
        chainId={ARC_MAINNET_ID}
        chainName={chain.name}
        label={`Send ${symbol}`}
        onClick={send}
        loading={isPending}
        loadingLabel="Confirm in wallet..."
      />
    </section>
  )
}
