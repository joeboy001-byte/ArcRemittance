import { fetchOnrampSession, type OnrampSession, type OnrampSessionRequest } from '@circle-fin/onramp-kit'
import { USE_MOCK_SESSION } from '@/config/onramp'

/** Backend that mints onramp sessions with the Circle API key. Lives in `api/onramp/sessions.ts` and runs on Vercel. */
const ONRAMP_SESSION_URL = 'https://arc-remittance.vercel.app/api/onramp/sessions'

/** Asks the wallet to sign a message. Returns the signature as a hex string. */
export type SignMessage = (message: string) => Promise<string>

// Keep in sync with `authMessage` in api/onramp/sessions.ts.
function authMessage(address: string, issuedAt: number): string {
  return `Arc Remittance: authorize a USDC purchase to ${address.toLowerCase()}.\nIssued at: ${issuedAt}`
}

// The server accepts a signature for 5 minutes. Reusing one for 4 avoids asking the user to sign twice
// when a second session is needed right away (for example the new-window backup).
const SIGNATURE_REUSE_MS = 4 * 60_000
const signatures = new Map<string, { issuedAt: number; signature: string }>()

/** Stand-in for the backend. Returns a session shaped like the real one and never touches the network. */
const mockSessionFetch: typeof fetch = (_input, init) => {
  const raw = typeof init?.body === 'string' ? init.body : '{}'
  const body = JSON.parse(raw) as Partial<OnrampSessionRequest>
  const session = {
    sessionId: `mock-session-${Date.now()}`,
    sessionToken: 'mock-session-token',
    expiresAt: new Date(Date.now() + 30 * 60_000).toISOString(),
    destinationWallet: body.destinationAddress,
  }
  return Promise.resolve(
    new Response(JSON.stringify(session), { status: 200, headers: { 'Content-Type': 'application/json' } }),
  )
}

/**
 * Asks the backend for an onramp session. The wallet signs a short message first, so the server can
 * confirm the caller controls the destination address before it mints anything.
 */
export async function getOnrampSession(
  body: OnrampSessionRequest,
  signMessage: SignMessage,
  signal?: AbortSignal,
): Promise<OnrampSession> {
  if (USE_MOCK_SESSION) {
    return fetchOnrampSession({ url: ONRAMP_SESSION_URL, body, signal, fetch: mockSessionFetch })
  }
  const key = body.destinationAddress.toLowerCase()
  let cached = signatures.get(key)
  if (!cached || Date.now() - cached.issuedAt > SIGNATURE_REUSE_MS) {
    const issuedAt = Date.now()
    cached = { issuedAt, signature: await signMessage(authMessage(body.destinationAddress, issuedAt)) }
    signatures.set(key, cached)
  }
  return fetchOnrampSession({
    url: ONRAMP_SESSION_URL,
    body,
    signal,
    headers: { Authorization: `Wallet ${cached.issuedAt}:${cached.signature}` },
  })
}
