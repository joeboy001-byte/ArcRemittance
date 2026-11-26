import type { AppKit } from '@circle-fin/app-kit'
import type { EIP1193Provider } from 'viem'
import type { Connector } from 'wagmi'

let kitPromise: Promise<AppKit> | undefined

/** Loads Circle App Kit on first use so the Remit tab stays light. */
export function getKit(): Promise<AppKit> {
  kitPromise ??= import('@circle-fin/app-kit').then((m) => new m.AppKit())
  return kitPromise
}

/** Builds a signing adapter from the connected browser wallet. Call after the wallet is on the right chain. */
export async function getAdapter(connector: Connector) {
  const { createViemAdapterFromProvider } = await import('@circle-fin/adapter-viem-v2')
  const provider = (await connector.getProvider()) as EIP1193Provider
  return createViemAdapterFromProvider({ provider })
}

/** Maps errors from the wallet or the kit to short plain-language text. Returns null for a user rejection. */
export function describeError(error: unknown): string | null {
  const raw = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
  const message = raw.toLowerCase()
  if (!message) return 'Something went wrong. Please try again.'
  if (message.includes('user rejected') || message.includes('user denied') || message.includes('rejected the request')) {
    return null
  }
  if (message.includes('insufficient')) return 'Insufficient balance for this amount plus network fees.'
  if (message.includes('unsupported_route') || message.includes('unsupported route')) {
    return 'This route is not supported right now.'
  }
  if (message.includes('network') || message.includes('timeout') || message.includes('fetch')) {
    return 'Network issue. Check your connection and try again.'
  }
  return raw.length > 0 && raw.length < 160 ? raw : 'Something went wrong. Please try again.'
}
