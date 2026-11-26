import { ExternalLink } from 'lucide-react'

export function TxLink({ href, label = 'View on explorer' }: { href: string; label?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold"
      style={{ color: 'var(--accent-hover)' }}
    >
      {label} <ExternalLink className="size-3" />
    </a>
  )
}
