import type { PrivyClientConfig } from '@privy-io/react-auth'
import { arc, arcTestnet, arbitrum, base, mainnet } from 'viem/chains'

/** Paste your App ID into `.env` as NEXT_PUBLIC_PRIVY_APP_ID (get one at https://dashboard.privy.io). */
export const PRIVY_APP_ID = (import.meta.env.NEXT_PUBLIC_PRIVY_APP_ID ?? '').trim()

/**
 * Chains the embedded wallet may use. Remit runs on Arc Testnet, Swap and Send on Arc
 * mainnet. Ethereum, Base and Arbitrum are listed so the wallet can hold and move funds
 * that arrive from those networks. This list must match the wagmi config in `src/config.ts`.
 */
export const PRIVY_CHAINS = [arc, arcTestnet, mainnet, base, arbitrum] as const

export const privyConfig: PrivyClientConfig = {
  // Email is the only login method: no browser wallet extension needed.
  loginMethods: ['email'],
  appearance: {
    theme: 'light',
    accentColor: '#122d45',
    showWalletLoginFirst: false,
  },
  embeddedWallets: {
    ethereum: {
      // Self-custodial wallet created automatically the first time someone logs in.
      createOnLogin: 'users-without-wallets',
    },
    showWalletUIs: true,
  },
  defaultChain: arc,
  supportedChains: [...PRIVY_CHAINS],
}
