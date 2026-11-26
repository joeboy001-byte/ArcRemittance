import type { BillCategory } from './types'

export interface BillProviderInfo {
  id: string
  name: string
  category: BillCategory
  /** Badge colour for the provider tile. Initials are used instead of brand logos. */
  color: string
  /** Validates the account field for this provider. Returns an error message or undefined. */
  validateAccount: (value: string) => string | undefined
}

export interface BillCategoryInfo {
  id: BillCategory
  label: string
  accountLabel: string
  accountPlaceholder: string
  inputMode: 'numeric' | 'text' | 'email'
  /** Only digits are accepted while typing when true. */
  digitsOnly: boolean
  /** Shown on the success screen. */
  successTitle: string
  /** Short noun used in summary text. */
  noun: string
  minNgn: number
  maxNgn: number
  /** Preset amounts. A `plan` name makes the preset render as a named plan row. */
  quickAmounts: { amount: number; plan?: string }[]
}

export const CATEGORIES: readonly BillCategoryInfo[] = [
  {
    id: 'airtime',
    label: 'Airtime',
    accountLabel: 'Phone number',
    accountPlaceholder: '08031234567',
    inputMode: 'numeric',
    digitsOnly: true,
    successTitle: 'Airtime Purchased Successfully!',
    noun: 'airtime',
    minNgn: 50,
    maxNgn: 50_000,
    quickAmounts: [500, 1000, 2000, 5000].map((amount) => ({ amount })),
  },
  {
    id: 'tv',
    label: 'Cable TV',
    accountLabel: 'Smartcard number',
    accountPlaceholder: '1234567890',
    inputMode: 'numeric',
    digitsOnly: true,
    successTitle: 'Cable TV Subscription Paid Successfully!',
    noun: 'subscription',
    minNgn: 100,
    maxNgn: 100_000,
    quickAmounts: [2500, 5000, 10000, 20000].map((amount) => ({ amount })),
  },
  {
    id: 'internet',
    label: 'Internet',
    accountLabel: 'Starlink Account ID or Email',
    accountPlaceholder: 'name@example.com or account ID',
    inputMode: 'text',
    digitsOnly: false,
    successTitle: 'Internet Subscription Paid Successfully!',
    noun: 'subscription',
    minNgn: 1000,
    maxNgn: 1_000_000,
    quickAmounts: [
      { amount: 38_000, plan: 'Residential Lite' },
      { amount: 57_000, plan: 'Residential Standard' },
      { amount: 238_000, plan: 'Roam Unlimited' },
    ],
  },
]

/** Nigerian mobile numbers: 11 digits starting 0, or +234 / 234 followed by 10 digits. */
export function normalisePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (digits.startsWith('234') && digits.length === 13) return `0${digits.slice(3)}`
  return digits
}

const phone = (value: string): string | undefined =>
  /^0[789][01]\d{8}$/.test(normalisePhone(value)) ? undefined : 'Enter a valid 11-digit Nigerian phone number.'

const smartcard = (digits: number) => (value: string): string | undefined =>
  new RegExp(`^\\d{${digits}}$`).test(value) ? undefined : `Smartcard number must be exactly ${digits} digits.`

/** A Starlink email address, or an account ID (letters, digits and dashes). */
const starlink = (value: string): string | undefined => {
  const v = value.trim()
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
  const accountId = /^[A-Za-z0-9-]{6,40}$/.test(v)
  return email || accountId ? undefined : 'Enter your Starlink account email or account ID.'
}

export const PROVIDERS: readonly BillProviderInfo[] = [
  { id: 'mtn', name: 'MTN', category: 'airtime', color: '#c99a00', validateAccount: phone },
  { id: 'airtel', name: 'Airtel', category: 'airtime', color: '#c4242c', validateAccount: phone },
  { id: 'glo', name: 'Glo', category: 'airtime', color: '#2e8b3d', validateAccount: phone },
  { id: '9mobile', name: '9mobile', category: 'airtime', color: '#5f7f1f', validateAccount: phone },
  { id: 'dstv', name: 'DSTV', category: 'tv', color: '#1f5fbf', validateAccount: smartcard(10) },
  { id: 'gotv', name: 'GOtv', category: 'tv', color: '#2f7a46', validateAccount: smartcard(10) },
  { id: 'startimes', name: 'StarTimes', category: 'tv', color: '#d9731e', validateAccount: smartcard(11) },
  { id: 'starlink', name: 'Starlink', category: 'internet', color: '#122d45', validateAccount: starlink },
]

export function getCategory(id: BillCategory): BillCategoryInfo {
  const found = CATEGORIES.find((c) => c.id === id)
  if (!found) throw new Error(`Unknown category ${id}`)
  return found
}

export function getProvider(id: string): BillProviderInfo {
  const found = PROVIDERS.find((p) => p.id === id)
  if (!found) throw new Error(`Unknown provider ${id}`)
  return found
}

export function providersFor(category: BillCategory): BillProviderInfo[] {
  return PROVIDERS.filter((p) => p.category === category)
}
