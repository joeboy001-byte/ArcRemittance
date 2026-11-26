import { Plus } from 'lucide-react'
import { useAddFunds } from '@/hooks/useAddFunds'

interface Props {
  variant?: 'primary' | 'ghost'
  label?: string
  /** Called right before the funding modal opens, for example to close a menu. */
  onOpen?: () => void
  className?: string
}

/** Opens the Circle onramp modal. Logs the user in first when needed. */
export function AddFundsButton({ variant = 'primary', label = 'Add funds', onOpen, className = '' }: Props) {
  const { open } = useAddFunds()

  return (
    <button
      type="button"
      onClick={() => {
        onOpen?.()
        open()
      }}
      className={`${variant === 'primary' ? 'btn-primary' : 'btn-ghost'} flex items-center justify-center gap-1.5 ${className}`}
      style={variant === 'primary' ? { width: 'auto', minHeight: 44, padding: '0 16px', borderRadius: 14 } : undefined}
    >
      <Plus className="size-4" />
      <span className="text-sm">{label}</span>
    </button>
  )
}
