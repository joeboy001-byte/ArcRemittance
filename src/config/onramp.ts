/**
 * Circle Onramp settings.
 *
 * USE_MOCK_SESSION: true sends no request and uses a fake session (the modal then shows a "Demo
 * session" banner and Circle's widget rejects it). false asks the real backend for a session; its
 * address is set in `src/lib/onramp/session.ts`.
 */
export const USE_MOCK_SESSION = false

/**
 * Widget origin. Must be the same value your backend uses. Defaults to Circle's sandbox.
 * For production set VITE_ONRAMP_WIDGET_BASE_URL to Circle's production widget origin.
 */
export const ONRAMP_WIDGET_BASE_URL = (
  import.meta.env.VITE_ONRAMP_WIDGET_BASE_URL ?? 'https://onramp-sandbox.arc.io'
).trim()
