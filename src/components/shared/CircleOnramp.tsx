import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { createOnrampKit, type OnrampWidget } from '@circle-fin/onramp-kit'
import { Loader2, Waypoints, X } from 'lucide-react'
import { useSignMessage } from 'wagmi'
import { Notice } from '@/components/shared/Notice'
import { useAuth } from '@/hooks/useAuth'
import { useTokenBalances } from '@/hooks/useTokenBalances'
import { ONRAMP_WIDGET_BASE_URL, USE_MOCK_SESSION } from '@/config/onramp'
import { getOnrampSession } from '@/lib/onramp/session'
import { describeError } from '@/lib/appkit'

interface Props {
  open: boolean
  onClose: () => void
  /** Called when the user chooses to deposit from another network instead. */
  onOpenBridge: () => void
}

type Status = 'loading' | 'ready' | 'submitted' | 'popup' | 'error'

/** Modal that shows Circle's Onramp widget. Funds are delivered to the logged-in user's wallet. */
export function CircleOnramp({ open, onClose, onOpenBridge }: Props) {
  const { address } = useAuth()
  const { signMessageAsync } = useSignMessage()
  const signRef = useRef(signMessageAsync)
  useEffect(() => {
    signRef.current = signMessageAsync
  }, [signMessageAsync])
  const { refetch } = useTokenBalances()
  const containerRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<Status>('loading')
  const [error, setError] = useState<string | null>(null)
  const inFrame = typeof window !== 'undefined' && window.self !== window.top
  const [openInWindow, setOpenInWindow] = useState<(() => void) | null>(null)

  useEffect(() => {
    if (!open || !address) return

    const ctrl = new AbortController()
    // Plain object so the effect never reassigns a captured variable.
    const run: { widget?: OnrampWidget; remints: number } = { remints: 0 }

    const body = {
      appUserId: `wallet:${address.toLowerCase()}`,
      destinationAddress: address,
      assets: { chains: ['arc'] as ['arc'] },
    }
    const sign = (message: string) => signRef.current({ message })

    // Backup route. A session is used up once the iframe has tried it, so the new window gets a
    // fresh one, minted now so the window can open straight from the click.
    const armWindow = async (kit: ReturnType<typeof createOnrampKit>) => {
      try {
        const fresh = await getOnrampSession(body, sign, ctrl.signal)
        if (ctrl.signal.aborted) return
        setOpenInWindow(() => () => {
          if (Date.parse(fresh.expiresAt) - Date.now() < 60_000) {
            setError('This checkout session expired. Close this window and tap Add funds again.')
            return
          }
          const result = kit.openWindow({ session: fresh })
          if (result.status === 'blocked') {
            setError(result.errorMessage ?? 'Your browser blocked the new window. Allow pop-ups and try again.')
            return
          }
          run.widget?.close()
          setError(null)
          setStatus('popup')
        })
      } catch {
        // The window route is optional. The error already shown still applies.
      }
    }

    const start = async () => {
      setStatus('loading')
      setError(null)
      setOpenInWindow(null)
      try {
        const session = await getOnrampSession(body, sign, ctrl.signal)
        const container = containerRef.current
        if (ctrl.signal.aborted || !container) return

        run.widget?.close()
        const kit = createOnrampKit({ widgetBaseUrl: ONRAMP_WIDGET_BASE_URL })
        run.widget = kit.mountIframe({
          session,
          container,
          title: 'Add funds',
          onInitializationSuccess: () => {
            run.remints = 0
            setStatus('ready')
          },
          onInitializationError: (envelope) => {
            console.warn('Onramp widget failed to start', envelope.code, envelope.payload)
            const detail = typeof envelope.payload?.message === 'string' ? ` ${envelope.payload.message}` : ''
            setError(`The checkout could not start (${envelope.code}).${detail}`)
            setStatus('error')
            void armWindow(kit)
          },
          onDepositSubmitted: () => {
            setStatus('submitted')
            void refetch()
          },
          onDepositSettled: () => {
            // UI hint only. The balance below is read from the chain.
            void refetch()
          },
          // Also fires for an invalid session, so allow one re-mint in a row to avoid a loop.
          onSessionExpired: () => {
            if (run.remints > 0) {
              setError('The checkout session could not be started. Please try again.')
              setStatus('error')
              void armWindow(kit)
              return
            }
            run.remints += 1
            void start()
          },
        })
      } catch (err) {
        if (ctrl.signal.aborted) return
        setError(describeError(err) ?? 'The checkout could not start.')
        setStatus('error')
      }
    }

    void start()

    return () => {
      ctrl.abort()
      run.widget?.close()
    }
  }, [open, address, refetch])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label="Add funds"
            className="relative flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white sm:rounded-3xl"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 px-5 pb-2 pt-5">
              <div>
                <h2 className="display text-xl font-bold">Add funds</h2>
                <p className="mt-0.5 text-xs text-pretty" style={{ color: 'var(--muted)' }}>
                  Buy USDC with a card or bank. It arrives in your Arc wallet.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={onClose}
                className="flex size-10 shrink-0 items-center justify-center rounded-full"
                style={{ background: 'var(--surface-muted)' }}
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-3 overflow-y-auto px-5 pb-5">
              {USE_MOCK_SESSION && (
                <Notice tone="warn">
                  Demo session: the backend is not connected yet, so Circle's checkout will show an invalid
                  session message. Nothing is charged.
                </Notice>
              )}
              {status === 'submitted' && (
                <Notice tone="info">Purchase submitted. Your balance updates when the funds arrive.</Notice>
              )}
              {status === 'popup' && (
                <Notice tone="info">
                  Checkout opened in a new window. Your balance updates when the funds arrive.
                </Notice>
              )}
              {error && <Notice tone="danger">{error}</Notice>}
              {status === 'error' && inFrame && (
                <Notice tone="info">
                  You are viewing the app inside a preview frame. Card checkout is tied to your registered
                  domain, so open your deployed site to use it.
                </Notice>
              )}
              {status === 'error' && openInWindow && (
                <button type="button" className="btn-ghost" onClick={openInWindow}>
                  Open checkout in a new window
                </button>
              )}

              <div className="relative overflow-hidden rounded-2xl" style={{ border: '1px solid var(--border)' }}>
                {status === 'loading' && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center gap-2 bg-white text-sm">
                    <Loader2 className="size-4 animate-spin" /> Starting checkout...
                  </div>
                )}
                {/* The kit needs a container with an explicit height. */}
                <div ref={containerRef} style={{ height: 'min(640px, 62dvh)' }} />
              </div>

              <button
                type="button"
                onClick={onOpenBridge}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 text-sm font-semibold"
                style={{ color: 'var(--accent-hover)' }}
              >
                <Waypoints className="size-4" />
                Deposit from another network instead
              </button>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
