import { useEffect, useRef } from 'react'
import { ArrowLeftRight, HandCoins, Landmark, Receipt, Send, Waypoints, type LucideIcon } from 'lucide-react'

export type TabId = 'remit' | 'swap' | 'bridge' | 'send' | 'request' | 'bills'

export const TABS: { id: TabId; label: string; Icon: LucideIcon }[] = [
  { id: 'remit', label: 'Remit', Icon: Landmark },
  { id: 'swap', label: 'Swap', Icon: ArrowLeftRight },
  { id: 'bridge', label: 'Bridge', Icon: Waypoints },
  { id: 'send', label: 'Send', Icon: Send },
  { id: 'request', label: 'Request', Icon: HandCoins },
  { id: 'bills', label: 'Bills', Icon: Receipt },
]

interface Props {
  active: TabId
  onChange: (tab: TabId) => void
}

export function TabBar({ active, onChange }: Props) {
  const listRef = useRef<HTMLDivElement>(null)

  // Keep the selected tab in view when the bar scrolls sideways.
  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`#tab-${active}`)
    el?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [active])

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label="Wallet sections"
      className="no-scrollbar flex snap-x gap-1 overflow-x-auto rounded-2xl p-1"
      style={{ background: 'var(--surface-muted)', border: '1px solid var(--border)' }}
    >
      {TABS.map(({ id, label, Icon }) => {
        const selected = id === active
        return (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={selected}
            aria-controls={`panel-${id}`}
            onClick={() => onChange(id)}
            className="flex min-h-[52px] min-w-[72px] flex-1 shrink-0 snap-center flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              background: selected ? '#fff' : 'transparent',
              color: selected ? 'var(--ink)' : 'var(--muted)',
              boxShadow: selected ? '0 1px 6px rgba(18,45,69,0.12)' : 'none',
              outlineColor: 'var(--focus)',
            }}
          >
            <Icon className="size-4" />
            {label}
          </button>
        )
      })}
    </div>
  )
}
