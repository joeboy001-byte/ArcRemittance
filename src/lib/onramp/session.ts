import { fetchOnrampSession, type OnrampSession, type OnrampSessionRequest } from '@circle-fin/onramp-kit'
import { ONRAMP_SESSION_ENDPOINT, USE_MOCK_SESSION } from '@/config/onramp'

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
 * Asks the backend for an onramp session for this user and wallet.
 *
 * TODO: Build the `/api/onramp/sessions` endpoint on a backend (for example a Vercel Serverless
 * Function in a project linked to a GitHub repo, or any server). It must:
 *   1. Use `createOnrampServerKit` from `@circle-fin/onramp-kit/server` with your Circle API key
 *      (server-side environment variable, never in this browser app) to mint the session.
 *      Use a testnet key with the sandbox URLs while testing, and a mainnet key for production.
 *   2. Authenticate the caller and reject the request if `appUserId` is not the signed-in user,
 *      or if `destinationAddress` is not a wallet that user owns (for example by having them sign
 *      a one-time message with their wallet and verifying it on the server).
 *   3. For card payments in production, set `referrerDomain` to the domain registered with Circle
 *      (KYB) and keep the widget origin identical to `VITE_ONRAMP_WIDGET_BASE_URL`.
 * Then set USE_MOCK_SESSION to false in `src/config/onramp.ts`.
 * Note: the static deploy used by Arc Studio cannot run this endpoint; host it separately.
 */
export function getOnrampSession(body: OnrampSessionRequest, signal?: AbortSignal): Promise<OnrampSession> {
  return fetchOnrampSession({
    url: ONRAMP_SESSION_ENDPOINT,
    body,
    signal,
    ...(USE_MOCK_SESSION ? { fetch: mockSessionFetch } : {}),
  })
}
