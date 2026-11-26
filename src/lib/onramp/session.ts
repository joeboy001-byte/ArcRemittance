import { fetchOnrampSession, type OnrampSession, type OnrampSessionRequest } from '@circle-fin/onramp-kit'
import { USE_MOCK_SESSION } from '@/config/onramp'

/** Backend that mints onramp sessions with the Circle API key (deployed separately on Vercel). */
const ONRAMP_SESSION_URL = 'https://arc-remittance.vercel.app/api/onramp/sessions'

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
 * The backend must keep the Circle API key server-side, allow this app's origin (CORS), and, before
 * going to production, confirm that `appUserId` is the signed-in user and that `destinationAddress`
 * is a wallet that user owns (for example with a signed one-time message). For card payments in
 * production it must also set `referrerDomain` and use the same widget origin as
 * `VITE_ONRAMP_WIDGET_BASE_URL`.
 */
export function getOnrampSession(body: OnrampSessionRequest, signal?: AbortSignal): Promise<OnrampSession> {
  return fetchOnrampSession({
    url: ONRAMP_SESSION_URL,
    body,
    signal,
    ...(USE_MOCK_SESSION ? { fetch: mockSessionFetch } : {}),
  })
}
