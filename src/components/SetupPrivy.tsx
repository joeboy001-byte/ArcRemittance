import { KeyRound } from 'lucide-react'

/** Shown instead of the app until a Privy App ID is added to `.env`. */
export function SetupPrivy() {
  return (
    <div className="flex min-h-dvh items-center px-4">
      <main className="glass-card mx-auto w-full max-w-md space-y-4 rounded-3xl p-6">
        <div className="flex size-12 items-center justify-center rounded-2xl" style={{ background: 'var(--accent)' }}>
          <KeyRound className="size-5 text-white" />
        </div>
        <h1 className="display text-2xl font-bold text-balance">Add your Privy App ID</h1>
        <p className="text-sm text-pretty" style={{ color: 'var(--muted)' }}>
          Email login needs a free Privy app. Follow these steps, then the wallet will open.
        </p>
        <ol className="list-decimal space-y-2 pl-5 text-sm" style={{ color: 'var(--ink-2)' }}>
          <li>
            Create an app at <span className="mono">dashboard.privy.io</span> and copy its App ID.
          </li>
          <li>
            In the Code panel, open <span className="mono">.env</span> and set{' '}
            <span className="mono">NEXT_PUBLIC_PRIVY_APP_ID</span> to that ID. Save the file.
          </li>
          <li>
            In the Privy dashboard, add this site&apos;s address to the allowed origins:{' '}
            <span className="mono break-all">{window.location.origin}</span>
          </li>
        </ol>
        <p className="text-xs text-pretty" style={{ color: 'var(--subtle)' }}>
          The App ID is public, so it is safe to keep in this file. Never paste an App Secret here.
        </p>
      </main>
    </div>
  )
}
