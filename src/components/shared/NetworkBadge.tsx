interface Props {
  name: string
  testnet?: boolean
}

export function NetworkBadge({ name, testnet }: Props) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
      style={{
        background: testnet ? 'rgba(138,90,0,0.1)' : 'rgba(26,128,71,0.1)',
        color: testnet ? 'var(--warn)' : 'var(--success)',
      }}
    >
      <span className="size-1.5 rounded-full" style={{ background: 'currentColor' }} />
      {name}
      {testnet ? ' (testnet)' : ''}
    </span>
  )
}
