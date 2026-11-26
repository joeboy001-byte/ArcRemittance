import { TokenUSDC } from '@web3icons/react'

const COLORS: Record<string, string> = {
  EURC: '#1f5fbf',
  cirBTC: '#d98a1e',
}

export function TokenIcon({ symbol, size = 28 }: { symbol: string; size?: number }) {
  if (symbol === 'USDC') return <TokenUSDC variant="branded" size={size} />
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full font-bold text-white"
      style={{ width: size, height: size, background: COLORS[symbol] ?? 'var(--accent)', fontSize: size * 0.4 }}
      aria-hidden
    >
      {symbol.slice(0, 1).toUpperCase()}
    </span>
  )
}
