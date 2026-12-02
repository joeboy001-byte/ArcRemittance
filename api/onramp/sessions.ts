import { createOnrampServerKit, createSessionRouteHandler } from '@circle-fin/onramp-kit/server'
import { isAddress, verifyMessage, type Hex } from 'viem'

/**
 * Vercel serverless function: POST /api/onramp/sessions
 *
 * Mints a short-lived Circle Onramp session. Runs on the server only, so the Circle API key is
 * never sent to the browser.
 *
 * Environment variables (set in the Vercel project settings, never in code):
 *   CIRCLE_API_KEY            Circle API key. A mainnet key for production, a testnet key for sandbox.
 *   ONRAMP_REFERRER_DOMAIN    Bare hostname registered with Circle (KYB), for example app.example.com.
 *                             Needed for debit card, Apple Pay and Google Pay in production.
 *   ONRAMP_API_BASE_URL       Optional. Leave empty for production, https://api-test.circle.com for sandbox.
 *   ONRAMP_WIDGET_BASE_URL    Optional. Leave empty for production, https://onramp-sandbox.arc.io for sandbox.
 *
 * Authorization: the caller must prove they control the destination wallet by sending a signed
 * message in the `Authorization: Wallet <issuedAtMs>:<signature>` header. The message text must match
 * `authMessage` in `src/lib/onramp/session.ts`.
 */

const MAX_SIGNATURE_AGE_MS = 5 * 60_000
const CLOCK_SKEW_MS = 30_000

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
}

// Keep in sync with `authMessage` in src/lib/onramp/session.ts.
function authMessage(address: string, issuedAt: number): string {
  return `Arc Remittance: authorize a USDC purchase to ${address.toLowerCase()}.\nIssued at: ${issuedAt}`
}

async function authorize(request: Request): Promise<boolean> {
  const body: unknown = await request.clone().json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) return false
  const { appUserId, destinationAddress } = body as Record<string, unknown>

  if (typeof destinationAddress !== 'string' || !isAddress(destinationAddress)) return false
  if (appUserId !== `wallet:${destinationAddress.toLowerCase()}`) return false

  const match = /^Wallet (\d{10,16}):(0x[0-9a-fA-F]+)$/.exec(request.headers.get('authorization') ?? '')
  if (!match) return false

  const issuedAt = Number(match[1])
  const age = Date.now() - issuedAt
  if (age < -CLOCK_SKEW_MS || age > MAX_SIGNATURE_AGE_MS) return false

  const valid = await verifyMessage({
    address: destinationAddress,
    message: authMessage(destinationAddress, issuedAt),
    signature: match[2] as Hex,
  }).catch(() => false)
  return valid === true
}

type SessionHandler = ReturnType<typeof createSessionRouteHandler>
let cachedHandler: SessionHandler | undefined

function getHandler(): SessionHandler | undefined {
  const apiKey = process.env.CIRCLE_API_KEY
  if (!apiKey) return undefined
  cachedHandler ??= createSessionRouteHandler(
    createOnrampServerKit({
      apiKey,
      referrerDomain: process.env.ONRAMP_REFERRER_DOMAIN || undefined,
      baseUrl: process.env.ONRAMP_API_BASE_URL || undefined,
      widgetBaseUrl: process.env.ONRAMP_WIDGET_BASE_URL || undefined,
    }),
    { authorize },
  )
  return cachedHandler
}

function withCors(response: Response): Response {
  const headers = new Headers(response.headers)
  for (const [key, value] of Object.entries(CORS_HEADERS)) headers.set(key, value)
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}

export function OPTIONS(): Response {
  return new Response(null, { status: 204, headers: CORS_HEADERS })
}

export async function POST(request: Request): Promise<Response> {
  const handler = getHandler()
  if (!handler) {
    return withCors(
      Response.json({ message: 'Onramp is not configured on the server (missing CIRCLE_API_KEY).' }, { status: 500 }),
    )
  }
  return withCors(await handler(request))
}
