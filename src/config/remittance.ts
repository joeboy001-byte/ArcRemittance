	import type { Address } from 'viem'
import { arcTestnet } from 'viem/chains'
import { getUsdc, requireChain } from '@/onchain-facts'

/**
 * ============================================================
 *  EDIT THIS: the wallet that receives every remittance payment
 *  (your settlement pool). Paste your own 0x address between the
 *  quotes. While this is empty or invalid, the app refuses to send.
 * ============================================================
 */
export const SETTLEMENT_ADDRESS: string = '0x84f9D5EC175c5Df8492D27F05Ba3847E0dCDa820'

export const TARGET_CHAIN_ID = arcTestnet.id
export const TARGET_CHAIN = requireChain(TARGET_CHAIN_ID)

const usdcFact = getUsdc(TARGET_CHAIN_ID)
if (!usdcFact) {
  throw new Error(`USDC is not available on chain ${TARGET_CHAIN_ID}`)
}
export const USDC_ADDRESS = usdcFact.address as Address

export const NIGERIAN_BANKS = [
  'Access Bank',
  'Citibank Nigeria',
  'Ecobank Nigeria',
  'Fidelity Bank',
  'First Bank of Nigeria',
  'First City Monument Bank (FCMB)',
  'Guaranty Trust Bank (GTBank)',
  'Kuda Bank',
  'Moniepoint',
  'OPay',
  'PalmPay',
  'Polaris Bank',
  'Providus Bank',
  'Stanbic IBTC Bank',
  'Standard Chartered Bank',
  'Sterling Bank',
  'Union Bank',
  'United Bank for Africa (UBA)',
  'Wema Bank',
  'Zenith Bank',
]
