import type { ReactNode } from 'react'
import { AlertTriangle, Info, OctagonAlert } from 'lucide-react'

type Tone = 'info' | 'warn' | 'danger'

const TONES: Record<Tone, { bg: string; fg: string; Icon: typeof Info }> = {
  info: { bg: 'var(--surface-muted)', fg: 'var(--ink-2)', Icon: Info },
  warn: { bg: 'rgba(138,90,0,0.08)', fg: 'var(--warn)', Icon: AlertTriangle },
  danger: { bg: 'rgba(186,43,76,0.08)', fg: 'var(--danger)', Icon: OctagonAlert },
}

export function Notice({ tone = 'info', children }: { tone?: Tone; children: ReactNode }) {
  const { bg, fg, Icon } = TONES[tone]
  return (
    <div
      className="flex items-start gap-2 rounded-2xl p-3 text-xs text-pretty"
      style={{ background: bg, color: fg }}
      role={tone === 'danger' ? 'alert' : 'status'}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div>{children}</div>
    </div>
  )
}
