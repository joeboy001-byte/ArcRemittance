# Arc Wallet

A wallet you open with just an email address. Login creates a self-custodial embedded wallet, so no browser extension is needed. Four tabs: Remit sends USDC to a fixed settlement wallet for Nigerian bank payouts (Arc Testnet). Swap, Bridge and Send work on Arc mainnet.

Built with [Arc Studio](https://studio.arc.io)

## Features

- **Email login:** log in with an email code. A wallet is created automatically for new users, and the header shows the address with copy and log out.
- **Remit** (Arc Testnet): choose Nigeria, Ghana or South Africa, enter the recipient's bank account (or a Ghana mobile money number) and a USDC amount, review, and send to your settlement wallet. The amount step shows an estimate in NGN, GHS or ZAR at a demo rate. Recipient details stay in the browser and appear on the confirmation receipt. The payout request is only logged to the console for now; connect a payout API (see `src/lib/payout/payoutApi.ts`) to make it real.
- **Swap** (Arc mainnet): swap between USDC, EURC and cirBTC with a live quote, minimum received and network fee shown in USDC.
- **Bridge** (Arc mainnet): a personal deposit address with a QR code. Send USDC to it from other supported EVM networks and it arrives in the Arc wallet. No network switching.
- **Send** (Arc mainnet): send USDC, EURC or cirBTC to any address, with a Max button and the network fee in USDC.
- **Request** (Arc mainnet): enter an amount and an optional note to get a shareable payment link with a QR code. Whoever opens the link sees a checkout page (`/pay`), logs in with email and pays in USDC.

- **Bills** (demo): pick Airtime (MTN, Airtel, Glo, 9mobile), Cable TV (DSTV, GOtv, StarTimes) or Internet (Starlink), enter the phone, smartcard or Starlink account, and an amount in naira. It shows the USDC equivalent at a demo rate and ends with a demo receipt. No real purchase is made and no USDC is charged.

- **Add funds:** a balance strip under the header shows the USDC balance on Arc and an Add funds button. It opens a modal with Circle's Onramp widget to buy USDC with a card or bank, delivered to the logged-in wallet, with a link to deposit from another network on the Bridge tab. Sessions are minted by a serverless function in `api/onramp/sessions.ts`, which needs `CIRCLE_API_KEY` set in the Vercel project. The wallet signs a short message first so only the wallet owner can start a purchase.

### Deploying to Vercel

`vercel.json` sends every path to the app so payment links (`/pay?...`) do not 404. Add your Vercel domain to the Privy allowed origins, and set `NEXT_PUBLIC_PRIVY_APP_ID` in the Vercel project settings.

Swap, Bridge and Send move real funds. Test with small amounts and review the code before relying on it.

## Tech stack

React, TypeScript, Vite, Tailwind CSS, React Router, wagmi, viem, Privy, Circle App Kit.

## Development

Prerequisites: [Bun](https://bun.sh) and a free [Privy](https://dashboard.privy.io) app.

```bash
bun install
bun run dev
bun run build
bun run check   # lint and typecheck
```

### Environment variables

| Name | Purpose |
| --- | --- |
| `NEXT_PUBLIC_PRIVY_APP_ID` | Your public Privy App ID. Required: without it the app shows a setup screen. |
| `CIRCLE_API_KEY` | Server only (Vercel project settings). Circle API key used by `api/onramp/sessions.ts`. Mainnet key for production. Never commit it. |
| `ONRAMP_REFERRER_DOMAIN` | Server only. Bare hostname registered with Circle, needed for card payments in production. |
| `ONRAMP_API_BASE_URL`, `ONRAMP_WIDGET_BASE_URL` | Server only, optional. Leave empty for production. |

In the Privy dashboard, add the site address (local, preview and deployed) to the allowed origins. For the Bridge deposit address, enable deposit addresses for your app and turn on gas sponsorship for the source networks.

### Set the receiving address

Open `src/config/remittance.ts` and set `SETTLEMENT_ADDRESS` to your wallet. Until it is set, Remit will not send payments.
