/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Public Privy App ID from dashboard.privy.io (safe to expose in the browser). */
  readonly NEXT_PUBLIC_PRIVY_APP_ID?: string
  /** Circle Onramp widget origin (public). Defaults to the sandbox widget. */
  readonly VITE_ONRAMP_WIDGET_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
