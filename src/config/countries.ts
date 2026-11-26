import { NIGERIAN_BANKS } from '@/config/remittance'
import { MOCK_NGN_PER_USDC } from '@/lib/bills/rate'
import { AmountError, formatUnitsFixed, parseUsdc } from '@/onchain-money'

export type CountryCode = 'NG' | 'GH' | 'ZA'
export type CurrencyCode = 'NGN' | 'GHS' | 'ZAR'
export type PayoutMethod = 'bank' | 'mobile_money'

export interface MobileMoneyConfig {
  providers: readonly string[]
  numberLabel: string
  numberPlaceholder: string
  /** Validates the mobile money number. */
  pattern: RegExp
  errorText: string
}

export interface CountryConfig {
  code: CountryCode
  name: string
  currency: CurrencyCode
  /** Plain-language currency name, for example "naira". */
  currencyName: string
  symbol: string
  /**
   * DEMO RATE: local currency per 1 USDC, for display only.
   * TODO: replace with a live quote from your payout partner before showing it as a real price.
   */
  mockRate: number
  banks: readonly string[]
  popularBanks: readonly string[]
  bankAccount: { label: string; placeholder: string; min: number; max: number }
  methods: readonly PayoutMethod[]
  momo?: MobileMoneyConfig
}

export const DEFAULT_COUNTRY: CountryCode = 'NG'

export const COUNTRIES: Record<CountryCode, CountryConfig> = {
  NG: {
    code: 'NG',
    name: 'Nigeria',
    currency: 'NGN',
    currencyName: 'naira',
    symbol: '₦',
    mockRate: MOCK_NGN_PER_USDC,
    banks: NIGERIAN_BANKS,
    popularBanks: ['Guaranty Trust Bank (GTBank)', 'Access Bank', 'Zenith Bank', 'United Bank for Africa (UBA)', 'OPay', 'Kuda Bank'],
    bankAccount: { label: 'Account number', placeholder: '0123456789', min: 10, max: 10 },
    methods: ['bank'],
  },
  GH: {
    code: 'GH',
    name: 'Ghana',
    currency: 'GHS',
    currencyName: 'Ghana cedis',
    symbol: 'GH₵',
    mockRate: 15,
    banks: [
      'Absa Bank Ghana',
      'Access Bank Ghana',
      'CalBank',
      'Ecobank Ghana',
      'Fidelity Bank Ghana',
      'GCB Bank',
      'Republic Bank Ghana',
      'Stanbic Bank Ghana',
      'Standard Chartered Bank Ghana',
      'Zenith Bank Ghana',
    ],
    popularBanks: ['GCB Bank', 'Ecobank Ghana', 'Stanbic Bank Ghana', 'Absa Bank Ghana'],
    bankAccount: { label: 'Account number', placeholder: '1234567890123', min: 10, max: 16 },
    methods: ['bank', 'mobile_money'],
    momo: {
      providers: ['MTN MoMo', 'Telecel Cash (Vodafone Cash)', 'AirtelTigo Money'],
      numberLabel: 'Mobile money number',
      numberPlaceholder: '0241234567',
      pattern: /^0\d{9}$/,
      errorText: 'Enter a 10-digit Ghana mobile number starting with 0.',
    },
  },
  ZA: {
    code: 'ZA',
    name: 'South Africa',
    currency: 'ZAR',
    currencyName: 'South African rand',
    symbol: 'R',
    mockRate: 18,
    banks: [
      'Absa',
      'African Bank',
      'Capitec Bank',
      'Discovery Bank',
      'FNB (First National Bank)',
      'Investec',
      'Nedbank',
      'Standard Bank',
      'TymeBank',
    ],
    popularBanks: ['FNB (First National Bank)', 'Standard Bank', 'Absa', 'Nedbank', 'Capitec Bank'],
    bankAccount: { label: 'Account number', placeholder: '1234567890', min: 7, max: 13 },
    methods: ['bank'],
  },
}

export const COUNTRY_LIST: readonly CountryConfig[] = [COUNTRIES.NG, COUNTRIES.GH, COUNTRIES.ZA]

/**
 * Converts a USDC amount to local currency with integer math (rounded down to 2 decimals).
 * Returns a plain decimal string such as "1500.00", or undefined for an invalid amount.
 */
export function usdcToLocal(usdc: string, country: CountryCode): string | undefined {
  try {
    const micro = parseUsdc(usdc)
    if (micro <= 0n) return undefined
    const rateCents = BigInt(Math.round(COUNTRIES[country].mockRate * 100))
    const minor = (micro * rateCents) / 10n ** 6n
    return formatUnitsFixed(minor, 2, 2)
  } catch (err) {
    if (err instanceof AmountError) return undefined
    throw err
  }
}

/** "1500.00" becomes "₦1,500.00" using the country's symbol. */
export function formatLocal(plain: string, country: CountryCode): string {
  const [whole, frac] = plain.split('.')
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return `${COUNTRIES[country].symbol}${grouped}${frac ? `.${frac}` : ''}`
}
