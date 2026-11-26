import { useCallback, useEffect, useState } from 'react'
import { Header } from '@/components/Header'
import { BalanceStrip } from '@/components/BalanceStrip'
import { TabBar, TABS, type TabId } from '@/components/TabBar'
import { RemitTab } from '@/components/remit/RemitTab'
import { SwapTab } from '@/components/swap/SwapTab'
import { BridgeTab } from '@/components/bridge/BridgeTab'
import { SendTab } from '@/components/send/SendTab'
import { RequestTab } from '@/components/request/RequestTab'
import { BillsTab } from '@/components/bills/BillsTab'
import { OPEN_TAB_EVENT } from '@/components/shared/OnrampProvider'

const PANELS: Record<TabId, () => React.JSX.Element> = {
  remit: RemitTab,
  swap: SwapTab,
  bridge: BridgeTab,
  send: SendTab,
  request: RequestTab,
  bills: BillsTab,
}

function initialTab(): TabId {
  const param = new URLSearchParams(window.location.search).get('tab')
  return TABS.find((t) => t.id === param)?.id ?? 'remit'
}

export default function WalletPage() {
  const [active, setActive] = useState<TabId>(initialTab)
  // A tab stays mounted once opened, so a half-filled form or a generated link is never lost.
  const [opened, setOpened] = useState<ReadonlySet<TabId>>(() => new Set([initialTab()]))

  const change = useCallback((tab: TabId) => {
    setActive(tab)
    setOpened((prev) => new Set(prev).add(tab))
    const url = new URL(window.location.href)
    url.searchParams.set('tab', tab)
    window.history.replaceState(null, '', url)
  }, [])

  // Other parts of the app (for example the Add funds modal) can ask for a tab to be opened.
  useEffect(() => {
    const onOpenTab = (event: Event) => {
      const id = (event as CustomEvent<string>).detail
      const tab = TABS.find((t) => t.id === id)
      if (tab) change(tab.id)
    }
    window.addEventListener(OPEN_TAB_EVENT, onOpenTab)
    return () => window.removeEventListener(OPEN_TAB_EVENT, onOpenTab)
  }, [change])

  return (
    <div className="min-h-dvh px-4 pb-24 pt-5">
      <main className="mx-auto flex max-w-md flex-col gap-4">
        <Header />
        <TabBar active={active} onChange={change} />
        <BalanceStrip />
        {TABS.filter((t) => opened.has(t.id)).map(({ id }) => {
          const Panel = PANELS[id]
          return (
            <div key={id} role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} hidden={id !== active}>
              <Panel />
            </div>
          )
        })}
      </main>
    </div>
  )
}
