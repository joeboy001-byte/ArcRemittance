/**
 * Circle Onramp settings.
 *
 * USE_MOCK_SESSION: while true, no request is sent. The app uses a fake session so the modal
 * can be built and styled before the backend exists. Circle's widget rejects that fake session,
 * so the modal shows a "Demo session" banner. Set it to false once `/api/onramp/sessions` exists.
 */
export const USE_MOCK_SESSION = true

/** Where the browser asks your backend for a session. Built separately, see `src/lib/onramp/session.ts`. */
export const ONRAMP_SESSION_ENDPOINT = '/api/onramp/sessions'

/**
 * Widget origin. Must be the same value your backend uses. Defaults to Circle's sandbox.
 * For production set VITE_ONRAMP_WIDGET_BASE_URL to Circle's production widget origin.
 */
export const ONRAMP_WIDGET_BASE_URL = (
  import.meta.env.VITE_ONRAMP_WIDGET_BASE_URL ?? 'https://onramp-sandbox.arc.io'
).trim()
