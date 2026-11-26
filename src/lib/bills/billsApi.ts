import { getProvider } from './catalog'
import type { BillQuote, BillReceipt, BillsProvider } from './types'

const MOCK_DELAY_MS = 2000

function demoReference(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(5))
  const code = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase()
  return `DEMO-${code}`
}

/**
 * Demo provider: waits a moment, then returns a fake receipt.
 * No airtime or subscription is bought and no USDC is charged.
 */
export const mockBillsProvider: BillsProvider = {
  async purchase(quote: BillQuote): Promise<BillReceipt> {
    await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS))
    return {
      ...quote,
      reference: demoReference(),
      providerName: getProvider(quote.providerId).name,
      createdAt: new Date().toISOString(),
      demo: true,
    }
  },
}

/*
 * TODO: PLUG IN THE REAL API HERE.
 *
 * To go live, write a provider that implements `BillsProvider` and assign it to
 * `billsProvider` below. Suggested order of operations for a real purchase:
 *   1. Collect the user's USDC (a transfer to your settlement address) and wait for it to confirm.
 *   2. Call VTPass or Reloadly from YOUR SERVER (their API keys must never ship in this
 *      browser app) with the provider, account number and naira amount from `quote`.
 *   3. Return the provider's response as a `BillReceipt` with `demo: false`, using the
 *      provider's own transaction reference.
 *   4. If step 2 fails after step 1 succeeded, refund the USDC or retry. Plan for this.
 *
 * Sketch (server route you would add):
 *   const res = await fetch('/api/bills/purchase', {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify(quote),
 *   })
 *   if (!res.ok) throw new Error('Purchase failed')
 *   return (await res.json()) as BillReceipt
 */
export const billsProvider: BillsProvider = mockBillsProvider
