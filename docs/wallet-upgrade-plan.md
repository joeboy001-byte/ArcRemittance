# Wallet upgrade plan: Remit, Swap, Bridge, Send

Status: proposal, no code written.

## 1. Packages

No new packages are needed. Already installed and enough for everything below:

- `@circle-fin/app-kit` (swap, bridge and quote estimates in one SDK)
- `@circle-fin/adapter-viem-v2` (connects the kit to the wagmi wallet)
- `wagmi`, `viem`, `@tanstack/react-query`, `framer-motion`, `lucide-react`, `@web3icons/react`

Not used: `@uniswap/sdk-core` and the 0x API. App Kit already routes swaps through an aggregator, needs no API key in the browser, and supports Arc directly. I have not verified that Uniswap v3 or 0x are deployed on Arc, so I would not build on them.

## 2. Navigation and layout

Mobile-first, `max-w-md`, Arc Light. A sticky top bar holds the logo, the wallet pill and the network badge, with the four tabs under it as a segmented control: Remit, Swap, Bridge, Send. The active tab is stored in the URL query (`?tab=swap`) so refresh and links keep the tab.

```
+------------------------------------+
| [logo] Wallet        [0x12..ab]    |
| Arc Mainnet badge                  |
| [ Remit | Swap | Bridge | Send ]   |
+------------------------------------+
| tab content                        |
```

## 3. Component structure

```
src/
  App.tsx                      thin shell: header, tab bar, active tab
  components/
    layout/AppHeader.tsx       logo, wallet pill, network badge
    layout/TabBar.tsx          the four tabs
    remit/RemitTab.tsx         wraps the existing flow (Stepper, steps, Confirmation) unchanged
    swap/SwapTab.tsx           swap card
    swap/TokenSelect.tsx       token picker with balance (shared with Send)
    bridge/BridgeTab.tsx       bridge card
    bridge/BridgeProgress.tsx  burn, attestation, mint progress
    send/SendTab.tsx           send card
    shared/AmountInput.tsx     big amount field with Max
    shared/FeeRow.tsx          "Network fee ~ X USDC" row
    shared/TxStatus.tsx        pending, confirmed, failed with explorer link
  hooks/
    useTokenBalances.ts        wagmi balance reads for USDC, EURC, cirBTC
    useAppKit.ts               App Kit instance plus viem adapter from the wagmi wallet
    useSwapQuote.ts            debounced estimate
    useBridgeEstimate.ts       estimate and time
    useGasEstimateUsdc.ts      gas for a send, shown in USDC
  config/
    tokens.ts                  Arc token list
    bridgeChains.ts            Ethereum, Base, Arbitrum
```

Existing remittance files (`RecipientStep`, `AmountStep`, `ReviewStep`, `Confirmation`, `Stepper`, `useSendUsdc`, `config/remittance.ts`) are not edited. `RemitTab` only wraps what `App.tsx` renders today. `src/config.ts` gets Arc Mainnet added to the wagmi chains, which is the one shared file that must change.

## 4. Swap tab

- From and To token pickers (USDC, EURC, cirBTC on Arc) with live balances read through wagmi.
- Amount input with Max, and a flip button.
- Quote through App Kit's estimate, debounced, showing the exchange rate, expected output, minimum received (slippage), provider fee and estimated network fee in USDC.
- A slippage setting with a default and a tight cap.
- The swap is a single "Swap" button that runs only on click. A note says the route goes through a third-party aggregator whose terms apply.
- USDC to USDC and any "native to USDC" pair is blocked, because on Arc they are the same asset.
- Pending, confirmed and failed states with an explorer link.

## 5. Bridge tab

- From dropdown: Ethereum, Base, Arbitrum. To is fixed to Arc Mainnet. Amount input with the source-chain USDC balance.
- Destination defaults to the connected wallet address.
- Estimated time: fast mode about 8 to 20 seconds, standard about 15 to 19 minutes. A speed toggle shows both.
- Fee estimate before sending.
- Permanent warning card: "CCTP transfers are irreversible once initiated."
- The wallet is switched to the source chain first. Progress shows approve, burn, attestation and mint using real step state from the kit. If a transfer stalls midway, a Resume button continues it and does not start a new one.
- Gas on the source chain is paid in that chain's own gas token (ETH), not USDC. I will label it that way so the USDC-gas message stays honest.

## 6. Send tab

- Destination `0x` address with validation (checksum, not the zero address, warning if it is your own address).
- Token select (same list as Swap), amount, Max.
- Network fee estimate converted to USDC on Arc. When sending USDC, Max leaves room for the fee so the transfer does not fail.
- A review line shows address, amount and fee before the single Send button.

## 7. Things to confirm before I build

1. **Network conflict.** `remittance.ts` targets Arc Testnet, and you asked me not to touch it. The new tabs target Arc Mainnet. I plan to keep Remit on Arc Testnet and show a clear network badge per tab, with a switch prompt when the wallet is on the wrong network. The alternative is moving Remit to mainnet, which means editing `remittance.ts`.
2. **Token addresses.** The project only has the USDC address for Arc Mainnet. I will take EURC and cirBTC addresses from Circle's official docs when I build, not from memory. If I cannot verify them, Send and balances will cover USDC only and Swap will still list all three through the kit.
3. **Backend flow.** There is no `naira-offramp-mcp` flow in this project's files, so there is nothing for me to avoid touching there.
4. **Mainnet.** Swap, Bridge and Send would move real funds. I would add a first-use notice and a large-amount warning, and I suggest testing with small amounts.
