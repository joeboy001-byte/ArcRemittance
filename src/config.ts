/**
 * wagmi configuration
 * Built with Arc Studio — https://studio.arc.io
 */

import { http } from 'wagmi'
// Privy's createConfig lets the Privy embedded wallet drive wagmi's connection state.
import { createConfig } from '@privy-io/wagmi'
import { arc, arcTestnet, arbitrum, base, mainnet } from 'viem/chains'
import { registerChain } from './tracing'

// Pre-register chain RPC URLs so trace events show correct chain names immediately
registerChain(arcTestnet.id, arcTestnet.rpcUrls.default.http[0])
registerChain(arc.id, arc.rpcUrls.default.http[0])

// arcTestnet: Remit tab. arc (mainnet): Swap, Send and Bridge deposits.
// mainnet, base, arbitrum: networks the wallet can hold funds on.
// Keep this list in sync with PRIVY_CHAINS in `src/config/privy.ts`.
export const config = createConfig({
  chains: [arcTestnet, arc, mainnet, base, arbitrum],
  transports: {
    [arcTestnet.id]: http(),
    [arc.id]: http(),
    [mainnet.id]: http(),
    [base.id]: http(),
    [arbitrum.id]: http(),
  },
})
