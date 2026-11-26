import { useEffect, useState } from 'react'
import { getShareBase } from '@/lib/share'

/** Resolves the public base URL once, so copy buttons can run synchronously inside a click. */
export function useShareBase(): string | null {
  const [base, setBase] = useState<string | null>(null)
  useEffect(() => {
    let active = true
    void getShareBase().then((value) => {
      if (active) setBase(value)
    })
    return () => {
      active = false
    }
  }, [])
  return base
}
