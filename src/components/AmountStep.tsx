import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { TokenUSDC } from '@web3icons/react'
import { useUsdcBalance } from '@/hooks/useUsdcBalance'
import { normaliseAmount, validateAmount } from '@/lib/validation'
import { COUNTRIES, formatLocal, usdcToLocal, type CountryCode } from '@/config/countries'

const QUICK = ['10', '25', '50', '100']

interface Props {
  country: CountryCode
  amount: string
  onChange: (amount: string) => void
  onBack: () => void
  onNext: () => void
}

export function AmountStep({ country, amount, onChange, onBack, onNext }: Props) {
  const { balance } = useUsdcBalance()
  const [touched, setTouched] = useState(false)
  const error = validateAmount(amount, balance)
  const config = COUNTRIES[country]
  const local = usdcToLocal(amount, country)

  return (
    <form
      className="space-y-5"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        setTouched(true)
        if (!error) onNext()
      }}
    >
      <div>
        <h2 className="display text-xl font-semibold">How much do you want to send?</h2>
        <p className="mt-0.5 text-sm text-pretty" style={{ color: 'var(--muted)' }}>
          Amounts are in USDC. Network fees are paid in USDC too.
        </p>
      </div>

      <div className="glass-inner rounded-3xl p-5">
        <div className="flex items-center gap-3">
          <TokenUSDC variant="branded" size={36} />
          <input
            inputMode="decimal"
            autoFocus
            value={amount}
            onChange={(e) => {
              const next = e.target.value.replace(/,/g, '.')
              if (next === '' || /^\d*\.?\d*$/.test(next)) onChange(next)
            }}
            onBlur={() => setTouched(true)}
            placeholder="0.00"
            aria-label="Amount in USDC"
            aria-invalid={touched && Boolean(error)}
            className="display min-w-0 flex-1 bg-transparent text-5xl font-bold tabular-nums outline-none placeholder:text-slate-300"
            style={{ color: 'var(--ink)' }}
          />
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="text-xs tabular-nums" style={{ color: 'var(--muted)' }}>
            {balance ? `Balance: ${balance.toFixed(2)} USDC` : 'Connect a wallet to see your balance'}
          </span>
          <button
            type="button"
            disabled={!balance || balance.isZero()}
            onClick={() => balance && onChange(balance.toString())}
            className="min-h-[44px] px-1 text-xs font-bold disabled:opacity-40"
            style={{ color: 'var(--accent-hover)' }}
          >
            Use max
          </button>
        </div>
      </div>

      <div className="glass-inner flex items-center justify-between gap-3 rounded-2xl p-4">
        <div>
          <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
            Recipient gets (estimate)
          </div>
          <div className="display text-2xl font-bold tabular-nums" aria-live="polite">
            {local ? formatLocal(local, country) : `${config.symbol}--`}
          </div>
        </div>
        <div className="text-right text-xs tabular-nums" style={{ color: 'var(--muted)' }}>
          <div className="font-semibold">{config.currency}</div>
          <div>
            1 USDC = {formatLocal(config.mockRate.toFixed(2), country)}
          </div>
          <div style={{ color: 'var(--subtle)' }}>Indicative rate</div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {QUICK.map((q) => {
          const tooMuch = Boolean(balance) && validateAmount(q, balance) !== undefined
          return (
            <button
              key={q}
              type="button"
              disabled={tooMuch}
              onClick={() => onChange(q)}
              className="chip justify-center"
              data-selected={normaliseAmount(amount) === q}
              style={{ minHeight: 44 }}
            >
              ${q}
            </button>
          )
        })}
      </div>

      {touched && error && (
        <p className="text-sm" style={{ color: 'var(--danger)' }} role="alert">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <button type="button" className="btn-ghost flex items-center gap-1.5" onClick={onBack} aria-label="Back">
          <ArrowLeft className="size-4" />
        </button>
        <button type="submit" className="btn-primary flex flex-1 items-center justify-center gap-2">
          Review payment <ArrowRight className="size-4" />
        </button>
      </div>
    </form>
  )
}
