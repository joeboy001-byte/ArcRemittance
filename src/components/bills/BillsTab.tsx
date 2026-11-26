import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Notice } from '@/components/shared/Notice'
import { InfoRow } from '@/components/shared/InfoRow'
import { ProviderPicker } from '@/components/bills/ProviderPicker'
import { BillsReceipt } from '@/components/bills/BillsReceipt'
import { billsProvider } from '@/lib/bills/billsApi'
import {
  CATEGORIES,
  getCategory,
  getProvider,
  normalisePhone,
  providersFor,
} from '@/lib/bills/catalog'
import { formatNgn, getNgnPerUsdc, ngnToUsdc, parseNgn } from '@/lib/bills/rate'
import type { BillCategory, BillReceipt } from '@/lib/bills/types'

export function BillsTab() {
  const [category, setCategory] = useState<BillCategory>('airtime')
  const [providerId, setProviderId] = useState('mtn')
  const [account, setAccount] = useState('')
  const [amount, setAmount] = useState('')
  const [touched, setTouched] = useState(false)
  const [paying, setPaying] = useState(false)
  const [receipt, setReceipt] = useState<BillReceipt | null>(null)
  const [error, setError] = useState<string | null>(null)

  const cat = getCategory(category)
  const provider = getProvider(providerId)
  const rate = getNgnPerUsdc()
  const usdc = ngnToUsdc(amount, rate)

  const accountError = account ? provider.validateAccount(account) : 'Enter the ' + cat.accountLabel.toLowerCase() + '.'
  const amountError = (() => {
    if (!amount) return 'Enter an amount.'
    const kobo = parseNgn(amount)
    if (kobo === undefined || kobo <= 0n) return 'Enter a valid amount (up to 2 decimals).'
    const ngn = Number(amount)
    if (ngn < cat.minNgn) return `The minimum is ${formatNgn(cat.minNgn)}.`
    if (ngn > cat.maxNgn) return `The maximum is ${formatNgn(cat.maxNgn)}.`
    return undefined
  })()

  const switchCategory = (next: BillCategory) => {
    setCategory(next)
    setProviderId(providersFor(next)[0].id)
    setAccount('')
    setAmount('')
    setTouched(false)
    setError(null)
  }

  const onAccount = (raw: string) => {
    if (category === 'airtime') setAccount(raw.replace(/[^\d+]/g, '').slice(0, 14))
    else if (category === 'tv') setAccount(raw.replace(/\D/g, '').slice(0, 11))
    else setAccount(raw.trim().slice(0, 80))
  }

  const pay = async () => {
    setTouched(true)
    if (accountError || amountError || !usdc) return
    setPaying(true)
    setError(null)
    try {
      // The only place the app talks to the bills backend. See billsApi.ts for the real-API TODO.
      const result = await billsProvider.purchase({
        category,
        providerId,
        account: category === 'airtime' ? normalisePhone(account) : account.trim(),
        amountNgn: amount,
        amountUsdc: usdc.toString(),
        rate,
      })
      setReceipt(result)
    } catch {
      setError('The payment could not be completed. Please try again.')
    } finally {
      setPaying(false)
    }
  }

  const reset = () => {
    setReceipt(null)
    setAccount('')
    setAmount('')
    setTouched(false)
    setError(null)
  }

  if (receipt) {
    return (
      <section className="glass-card rounded-3xl p-5">
        <BillsReceipt receipt={receipt} onReset={reset} />
      </section>
    )
  }

  return (
    <section className="glass-card space-y-4 rounded-3xl p-5">
      <div>
        <h2 className="display text-xl font-semibold">Pay bills</h2>
        <p className="mt-0.5 text-sm text-pretty" style={{ color: 'var(--muted)' }}>
          Airtime, cable TV and internet, paid from your USDC.
        </p>
      </div>

      <Notice tone="warn">Demo mode: no real purchase is made and no USDC is charged.</Notice>

      <div
        role="tablist"
        aria-label="Bill category"
        className="grid grid-cols-3 gap-1 rounded-2xl p-1"
        style={{ background: 'var(--surface-muted)', border: '1px solid var(--border)' }}
      >
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={c.id === category}
            disabled={paying}
            onClick={() => switchCategory(c.id)}
            className="min-h-[44px] rounded-xl text-sm font-semibold transition-colors"
            style={{
              background: c.id === category ? '#fff' : 'transparent',
              color: c.id === category ? 'var(--ink)' : 'var(--muted)',
              boxShadow: c.id === category ? '0 1px 6px rgba(18,45,69,0.12)' : 'none',
            }}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div>
        <div className="mb-1.5 text-xs font-semibold" style={{ color: 'var(--ink-2)' }}>
          Provider
        </div>
        <ProviderPicker
          providers={providersFor(category)}
          value={providerId}
          onChange={(id) => {
            setProviderId(id)
            setAccount('')
          }}
          disabled={paying}
        />
      </div>

      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--ink-2)' }}>
          {cat.accountLabel}
        </span>
        <input
          className={`field ${category === 'internet' ? '' : 'mono tabular-nums'}`}
          inputMode={cat.inputMode}
          type={category === 'internet' ? 'text' : 'tel'}
          value={account}
          disabled={paying}
          onChange={(e) => onAccount(e.target.value)}
          onBlur={() => setTouched(true)}
          placeholder={cat.accountPlaceholder}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={touched && Boolean(accountError)}
        />
        {touched && accountError && (
          <span className="mt-1.5 block text-xs" style={{ color: 'var(--danger)' }} role="alert">
            {accountError}
          </span>
        )}
      </label>

      <div>
        <div className="glass-inner rounded-3xl p-4">
          <label htmlFor="bill-amount" className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
            Amount in NGN
          </label>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="display text-3xl font-bold" style={{ color: 'var(--subtle)' }}>
              ₦
            </span>
            <input
              id="bill-amount"
              inputMode="decimal"
              value={amount}
              disabled={paying}
              onChange={(e) => {
                const next = e.target.value.replace(/,/g, '.')
                if (next === '' || /^\d*\.?\d{0,2}$/.test(next)) setAmount(next)
              }}
              onBlur={() => setTouched(true)}
              placeholder="0"
              aria-invalid={touched && Boolean(amountError)}
              className="display min-w-0 flex-1 bg-transparent text-3xl font-bold tabular-nums outline-none placeholder:text-slate-300"
              style={{ color: 'var(--ink)' }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-xs tabular-nums" style={{ color: 'var(--muted)' }}>
            <span>{usdc ? `≈ ${usdc.toFixed(4)} USDC` : '≈ -- USDC'}</span>
            <span>Demo rate: 1 USDC = {formatNgn(rate)}</span>
          </div>
        </div>
        {touched && amountError && (
          <p className="mt-1.5 text-xs" style={{ color: 'var(--danger)' }} role="alert">
            {amountError}
          </p>
        )}
        {cat.quickAmounts.some((q) => q.plan) ? (
          <div className="mt-2 space-y-2" role="group" aria-label="Plans">
            {cat.quickAmounts.map((q) => (
              <button
                key={q.amount}
                type="button"
                disabled={paying}
                onClick={() => setAmount(String(q.amount))}
                className="chip w-full justify-between"
                data-selected={Number(amount) === q.amount}
                style={{ minHeight: 48, borderRadius: 16, paddingLeft: 14, paddingRight: 14 }}
              >
                <span className="text-sm">{q.plan}</span>
                <span className="text-sm tabular-nums">{formatNgn(q.amount)}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-2 grid grid-cols-4 gap-2">
            {cat.quickAmounts.map((q) => (
              <button
                key={q.amount}
                type="button"
                disabled={paying}
                onClick={() => setAmount(String(q.amount))}
                className="chip justify-center"
                data-selected={Number(amount) === q.amount}
                style={{ minHeight: 44, paddingLeft: 4, paddingRight: 4 }}
              >
                {q.amount >= 1000 ? `${q.amount / 1000}k` : q.amount}
              </button>
            ))}
          </div>
        )}
      </div>

      {usdc && !amountError && !accountError && (
        <div className="divide-y rounded-2xl px-4" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
          <InfoRow label={cat.label}>{provider.name}</InfoRow>
          <InfoRow label={cat.accountLabel}>
            <span className="break-all">{account}</span>
          </InfoRow>
          <InfoRow label="You pay" hint="Demo only, nothing is charged">
            {formatNgn(amount)} ≈ {usdc.toFixed(4)} USDC
          </InfoRow>
        </div>
      )}

      {error && <Notice tone="danger">{error}</Notice>}

      <button type="button" className="btn-primary" disabled={paying} onClick={() => void pay()}>
        {paying ? (
          <span className="flex items-center justify-center gap-2">
            <Loader2 className="size-4 animate-spin" /> Processing payment...
          </span>
        ) : amount && !amountError ? (
          `Pay ${formatNgn(amount)}`
        ) : (
          'Pay'
        )}
      </button>
    </section>
  )
}
