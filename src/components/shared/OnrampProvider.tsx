import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CircleOnramp } from '@/components/shared/CircleOnramp'
import { OnrampContext } from '@/components/shared/onrampContext'

/** Name of the browser event the wallet page listens for to switch tabs. */
export const OPEN_TAB_EVENT = 'wallet:open-tab'

/** Holds the single Circle onramp modal so any button can open it. Must sit inside the router. */
export function OnrampProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const openOnramp = useCallback(() => setOpen(true), [])
  const close = useCallback(() => setOpen(false), [])

  const openBridge = useCallback(() => {
    setOpen(false)
    if (location.pathname === '/') {
      window.dispatchEvent(new CustomEvent(OPEN_TAB_EVENT, { detail: 'bridge' }))
    } else {
      void navigate('/?tab=bridge')
    }
  }, [location.pathname, navigate])

  const value = useMemo(() => ({ openOnramp }), [openOnramp])

  return (
    <OnrampContext.Provider value={value}>
      {children}
      <CircleOnramp open={open} onClose={close} onOpenBridge={openBridge} />
    </OnrampContext.Provider>
  )
}
