import { useState } from 'react'
import { ArrowRight, Check, Landmark, Smartphone } from 'lucide-react'
import { FormField } from '@/components/FormField'
import { COUNTRIES, COUNTRY_LIST, type CountryCode, type PayoutMethod } from '@/config/countries'
import { validateRecipient, type RecipientFields } from '@/lib/validation'

interface Props {
  values: RecipientFields
  onChange: (values: RecipientFields) => void
  onNext: () => void
}

type Field = 'bankName' | 'accountNumber' | 'accountName'

export function RecipientStep({ values, onChange, onNext }: Props) {
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})
  const errors = validateRecipient(values)
  const show = (k: Field) => (touched[k] ? errors[k] : undefined)
  const blur = (k: Field) => () => setTouched((t) => ({ ...t, [k]: true }))
  const set = (patch: Partial<RecipientFields>) => onChange({ ...values, ...patch })

  const country = COUNTRIES[values.country]
  const momo = values.method === 'mobile_money' ? country.momo : undefined
  const { min, max } = country.bankAccount

  const pickCountry = (code: CountryCode) => {
    if (code === values.country) return
    // Bank lists and account formats differ by country, so those fields start fresh.
    onChange({ ...values, country: code, method: 'bank', bankName: '', accountNumber: '' })
    setTouched({})
  }

  const pickMethod = (method: PayoutMethod) => {
    if (method === values.method) return
    onChange({ ...values, method, bankName: '', accountNumber: '' })
    setTouched({})
  }

  const next = () => {
    setTouched({ bankName: true, accountNumber: true, accountName: true })
    if (Object.keys(errors).length === 0) onNext()
  }

  const accountComplete = Boolean(momo ? momo.pattern.test(values.accountNumber) : errors.accountNumber === undefined)

  return (
    <form
      className="space-y-5"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        next()
      }}
    >
      <div>
        <h2 className="display text-xl font-semibold">Who are you sending to?</h2>
        <p className="mt-0.5 text-sm text-pretty" style={{ color: 'var(--muted)' }}>
          Choose a country, then enter their account. They will receive {country.currencyName} ({country.currency}).
        </p>
      </div>

      <div>
        <div className="mb-1.5 text-xs font-semibold" style={{ color: 'var(--ink-2)' }}>
          Country
        </div>
        <div role="radiogroup" aria-label="Country" className="grid grid-cols-3 gap-2">
          {COUNTRY_LIST.map((c) => {
            const selected = c.code === values.country
            return (
              <button
                key={c.code}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => pickCountry(c.code)}
                className="flex min-h-[64px] flex-col items-start justify-center rounded-2xl px-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  background: selected ? '#fff' : 'var(--surface-strong)',
                  border: `1.5px solid ${selected ? 'var(--accent)' : 'var(--border)'}`,
                  outlineColor: 'var(--focus)',
                }}
              >
                <span className="text-sm font-semibold leading-tight">{c.name}</span>
                <span className="text-xs tabular-nums" style={{ color: 'var(--muted)' }}>
                  {c.currency}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {country.methods.length > 1 && (
        <div>
          <div className="mb-1.5 text-xs font-semibold" style={{ color: 'var(--ink-2)' }}>
            Payout method
          </div>
          <div
            role="radiogroup"
            aria-label="Payout method"
            className="grid grid-cols-2 gap-1 rounded-2xl p-1"
            style={{ background: 'var(--surface-muted)', border: '1px solid var(--border)' }}
          >
            {(
              [
                { id: 'bank', label: 'Bank account', Icon: Landmark },
                { id: 'mobile_money', label: 'Mobile money', Icon: Smartphone },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={values.method === id}
                onClick={() => pickMethod(id)}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors"
                style={{
                  background: values.method === id ? '#fff' : 'transparent',
                  color: values.method === id ? 'var(--ink)' : 'var(--muted)',
                  boxShadow: values.method === id ? '0 1px 6px rgba(18,45,69,0.12)' : 'none',
                }}
              >
                <Icon className="size-4" />
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {momo ? (
        <FormField label="Mobile money provider" error={show('bankName')}>
          <div role="radiogroup" aria-label="Mobile money provider" className="flex flex-wrap gap-1.5">
            {momo.providers.map((provider) => {
              const selected = values.bankName === provider
              return (
                <button
                  key={provider}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    set({ bankName: provider })
                    blur('bankName')()
                  }}
                  className="chip"
                  data-selected={selected}
                  style={{ minHeight: 44 }}
                >
                  {selected && <Check className="size-3" />}
                  {provider}
                </button>
              )
            })}
          </div>
        </FormField>
      ) : (
        <FormField label="Recipient bank" error={show('bankName')}>
          <div className="relative">
            <Landmark className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2" style={{ color: 'var(--subtle)' }} />
            <input
              className="field"
              style={{ paddingLeft: 40 }}
              list={`banks-${country.code}`}
              value={values.bankName}
              onChange={(e) => set({ bankName: e.target.value })}
              onBlur={blur('bankName')}
              placeholder="Search or type a bank"
              autoComplete="off"
              aria-invalid={Boolean(show('bankName'))}
            />
            <datalist id={`banks-${country.code}`}>
              {country.banks.map((bank) => (
                <option key={bank} value={bank} />
              ))}
            </datalist>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {country.popularBanks.map((bank) => {
              const selected = values.bankName === bank
              return (
                <button
                  key={bank}
                  type="button"
                  onClick={() => set({ bankName: bank })}
                  className="chip"
                  data-selected={selected}
                >
                  {selected && <Check className="size-3" />}
                  {bank.replace(/ \(.*\)/, '')}
                </button>
              )
            })}
          </div>
        </FormField>
      )}

      <FormField
        label={momo ? momo.numberLabel : country.bankAccount.label}
        hint={momo ? `${values.accountNumber.length}/10` : min === max ? `${values.accountNumber.length}/${max}` : undefined}
        error={show('accountNumber')}
      >
        <div className="relative">
          <input
            className="field mono tabular-nums"
            inputMode="numeric"
            maxLength={momo ? 10 : max}
            value={values.accountNumber}
            onChange={(e) => set({ accountNumber: e.target.value.replace(/\D/g, '').slice(0, momo ? 10 : max) })}
            onBlur={blur('accountNumber')}
            placeholder={momo ? momo.numberPlaceholder : country.bankAccount.placeholder}
            autoComplete="off"
            aria-invalid={Boolean(show('accountNumber'))}
          />
          {accountComplete && (
            <Check className="absolute right-3.5 top-1/2 size-4 -translate-y-1/2" style={{ color: 'var(--success)' }} />
          )}
        </div>
      </FormField>

      <FormField label={momo ? 'Mobile money account name' : 'Account holder full name'} error={show('accountName')}>
        <input
          className="field"
          value={values.accountName}
          onChange={(e) => set({ accountName: e.target.value })}
          onBlur={blur('accountName')}
          placeholder="Exactly as it appears on the account"
          autoComplete="off"
          aria-invalid={Boolean(show('accountName'))}
        />
      </FormField>

      <button type="submit" className="btn-primary flex items-center justify-center gap-2">
        Continue <ArrowRight className="size-4" />
      </button>
    </form>
  )
}
