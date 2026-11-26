import { useCallback } from 'react'
import { toast } from 'sonner'
import { useOnramp } from '@/components/shared/onrampContext'
import { useAuth } from '@/hooks/useAuth'

/** Opens the Circle onramp modal. Starts login first when the user is signed out. */
export function useAddFunds() {
  const { openOnramp } = useOnramp()
  const { ready, authenticated, login, address } = useAuth()

  const open = useCallback(() => {
    if (!ready) return
    if (!authenticated) {
      login()
      return
    }
    if (!address) {
      toast.error('Your wallet is still being set up. Try again in a moment.')
      return
    }
    openOnramp()
  }, [ready, authenticated, login, address, openOnramp])

  return { open }
}
