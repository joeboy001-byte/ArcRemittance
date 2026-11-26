import type { Address } from 'viem'
import { arc } from 'viem/chains'
import { getUsdc } from '@/onchain-facts'

/** Chain used by the Swap and Send tabs. */
export const ARC_MAINNET_ID = arc.id

export type TokenSymbol = 'USDC' | 'EURC' | 'cirBTC'

export interface WalletToken {
  symbol: TokenSymbol
  name: string
  address: Address
  decimals: number
  /** Symbol the Circle App Kit expects for swaps. */
  kitSymbol: 'USDC' | 'EURC' | 'CIRBTC'
  /** Digits to show in balances. */
  displayDigits: number
}

const usdc = getUsdc(ARC_MAINNET_ID)
if (!usdc) {
  throw new Error('USDC is not available on Arc in the onchain facts registry')
}

/**
 * Arc mainnet tokens. USDC comes from the onchain facts registry. EURC and cirBTC
 * come from Circle's official contract address list:
 * https://docs.arc.io/arc/references/contract-addresses.md
 * Verify these on the explorer before using larger amounts.
 */
export const TOKENS: readonly WalletToken[] = [
  {
    symbol: 'USDC',
    name: 'USD Coin',
    address: usdc.address as Address,
    decimals: usdc.decimals,
    kitSymbol: 'USDC',
    displayDigits: 2,
  },
  {
    symbol: 'EURC',
    name: 'Euro Coin',
    address: '0xbEf5f6d51CB62b58e6A8f77868681825C6fe21c1',
    decimals: 6,
    kitSymbol: 'EURC',
    displayDigits: 2,
  },
  {
    symbol: 'cirBTC',
    name: 'Circle Bitcoin',
    address: '0x171A4217b86A807A64eB94757Db6849fb4bDbAA0',
    decimals: 8,
    kitSymbol: 'CIRBTC',
    displayDigits: 6,
  },
]

export function getToken(symbol: TokenSymbol): WalletToken {
  const token = TOKENS.find((t) => t.symbol === symbol)
  if (!token) throw new Error(`Unknown token ${symbol}`)
  return token
}
