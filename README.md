# YO Savings Jar

YO Savings Jar is a hackathon-ready DeFi savings app built on YO Protocol.  
It combines a visual savings jar, guided deposit/redeem flows, and an AI advisor that can reason about the user's live portfolio context.

## What the app includes

- Savings Jar dashboard with goal progress, yield tracking, vault breakdown, and recent activity
- Deposit experience with vault selection, token/network context, projections, and transaction status
- Redeem experience with per-vault controls, remaining-position preview, and modal lifecycle states
- PixelWave micro-interactions and tab transition effects
- AI Advisor chat powered by NVIDIA NIM streaming responses
- Risk badges, friendly error message mapping, and degraded-state messaging
- Mobile bottom nav and mobile AI bottom-sheet UX

## Tech stack

- React + TypeScript + Vite
- Tailwind CSS
- YO Protocol React SDK (`@yo-protocol/react`)
- Wagmi + RainbowKit
- Zustand (UI and chat state)
- NVIDIA NIM Chat Completions API

## Environment variables

Create a `.env` file from `.env.example` and set:

- `VITE_WC_PROJECT_ID` - WalletConnect project id
- `VITE_ALCHEMY_KEY` - RPC/provider key
- `VITE_NIM_API_KEY` - NVIDIA NIM API key
- `VITE_NIM_MODEL` - NIM model id
- `VITE_NIM_BASE_URL` - NIM base URL (defaults to NVIDIA Integrate endpoint)

## Local development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Product story

The app is designed to make DeFi savings feel understandable and actionable:

- A visual jar metaphor shows progress toward a savings target.
- Users can compare vault outcomes before depositing.
- Risk context is surfaced at the point of decision.
- AI guidance is contextualized with portfolio and vault data.

## Notes

- Vault APY projections are estimates and not guarantees.
- On-chain execution outcomes (timing, queue behavior, returns) depend on network and vault conditions.
- For hackathon demos, connect a compatible wallet on supported chains and use YO-enabled assets.

## How this uses the YO SDK (judge-ready)
This project does not use mock transactions. The deposit/redeem UX is powered by `@yo-protocol/react` hooks and the UI shows real transaction hashes linked to public explorers.

Deposit flow (real on-chain tx)
- `src/tabs/DepositTab.tsx` uses `usePreviewDeposit` (shares preview) and `useDeposit` (transaction submission) from `@yo-protocol/react`.
- When you click deposit, the app calls `deposit({ token, amount })` with the selected YO vault id and the underlying token address.
- Transaction lifecycle and proof:
  - `useDeposit` provides `step`, `hash`, and `approveHash`
  - `src/components/TxStatusModal/TxStatusModal.tsx` renders those hashes as clickable explorer links

Redeem flow (real on-chain tx)
- `src/tabs/RedeemTab.tsx` uses `usePreviewRedeem` (assets preview) and `useRedeem` (transaction submission) from `@yo-protocol/react`.
- When you click redeem, the app calls `redeem(shares)` and shows the resulting `hash` in `TxStatusModal`.
- Redeem previews use on-protocol calculations (`usePreviewRedeem`), so the user can see the expected assets before confirming.

Live portfolio + vault context (on-chain reads)
- `src/hooks/usePortfolio.ts` aggregates:
  - `useUserPosition` (your actual yoToken balances per vault)
  - `useVaultState` (vault metadata used for interpreting balances)
- `src/tabs/JarDashboard.tsx` also uses `useVaultTransactionHistory(..., { allNetworks: true })` to display recent deposits/redeems with explorer links.

AI advisor is grounded in live on-chain data
- `src/hooks/useNIM.ts` builds the NVIDIA NIM `systemPrompt` from `src/lib/nimContext.ts`.
- `nimContext.ts` includes portfolio totals and per-vault positions (from `usePortfolio`) so the AI answers are tied to the connected wallet’s real YO holdings.

## Supported chains and live vaults
- Wallet/network support is configured in `src/wagmi.config.ts`:
  - Base (`base.id`)
  - Ethereum mainnet (`mainnet.id`)
  - Arbitrum (`arbitrum.id`)
- YO vault ids are defined in `src/lib/vaultConfig.ts`:
  - `yoUSD`, `yoETH`, `yoBTC`, `yoEUR`, `yoGOLD`
- Deposit token wiring (important for the demo):
  - `yoUSD` deposits are enabled on Base (USDC).
  - `yoETH` deposits are enabled on Ethereum and Base (WETH).
  - `yoBTC`, `yoEUR`, and `yoGOLD` deposit token addresses are marked `TODO` in `vaultConfig.ts`, so their deposit action will be disabled until those token addresses are wired.

## What makes this different from other DeFi projects
- Progressive, trust-building UX: the savings jar + small set of core actions (Deposit / Redeem) are designed to reduce cognitive load while still exposing transaction status and explorer hashes.
- Real protocol integration: deposit/redeem/portfolio reads all come from `@yo-protocol/react`, not mocked logic.
- “Explainable AI” (not generic chat): the AI prompt is built from the user’s actual live YO portfolio snapshot, and streaming responses are grounded in that data.
- Risk & trust messaging: vault risk badges + friendly error handling + clear disclaimers around APY projections and on-chain execution variability.

## Deploy correctly on Vercel (so NIM works)
- This project expects `VITE_NIM_BASE_URL=/nimproxy/v1` for browser calls.
- In production, Vercel must route `/nimproxy/*` to NVIDIA Integrate.
- The repo includes `vercel.json` with this rewrite:
  - `/nimproxy/:path*` -> `https://integrate.api.nvidia.com/:path*`

Vercel environment variables (from `.env.example`)
- `VITE_WC_PROJECT_ID`
- `VITE_ALCHEMY_KEY`
- `VITE_NIM_API_KEY`
- `VITE_NIM_MODEL`
- `VITE_NIM_BASE_URL` (set to `/nimproxy/v1` as in `.env.example`)

Note: `VITE_*` values are embedded into the client bundle at build time, so `VITE_NIM_API_KEY` is not “secret-safe” for real production. For a hackathon demo it works as implemented.

## Quick demo script (what judges should do)
1. Connect a wallet.
2. Go to `Deposit`, pick `yoUSD` (Base) or `yoETH` (Ethereum/Base), enter an amount, and submit the deposit.
3. Confirm the transaction; verify the explorer hash in the on-screen status modal.
4. Switch to `Redeem`, redeem part of your position, and verify the redeem tx hash in the same modal.

