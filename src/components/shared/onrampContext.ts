import { createContext, useContext } from 'react'

export interface OnrampContextValue {
  /** Opens the Circle onramp modal. Caller must make sure the user is logged in. */
  openOnramp: () => void
}

export const OnrampContext = createContext<OnrampContextValue | null>(null)

export function useOnramp(): OnrampContextValue {
  const value = useContext(OnrampContext)
  if (!value) throw new Error('useOnramp must be used inside OnrampProvider')
  return value
}
