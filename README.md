# Hello, Solana

A small, beginner-friendly Solana dapp that runs on **devnet**. It lets you:

- connect a Wallet Standard-compatible browser wallet;
- read the wallet's devnet SOL balance;
- review a transaction before the wallet opens; and
- post `Hello, Solana!` through the public SPL Memo program.

No custom program deployment or private key file is required. The connected
wallet remains the only signer and fee payer.

## Run locally

Requirements: Node.js 22.13 or newer and a Solana browser wallet such as
Phantom, Solflare, or Backpack.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Set your wallet to devnet,
connect it, and use [Solana's faucet](https://faucet.solana.com) if you need test
SOL for the network fee.

## Configure the RPC endpoint

The app defaults to Solana's public devnet RPC. For a dedicated endpoint:

```bash
cp .env.example .env.local
```

Then replace the two URLs in `.env.local`. Never commit RPC credentials.

## Verify the project

```bash
npm run lint
npm test
```

`npm test` creates a production build and verifies the server-rendered page and
the transaction safety controls.

## How the Solana flow works

1. `walletSigner({ chain: "solana:devnet" })` discovers Wallet Standard wallets.
2. The RPC plugin reads the connected address's balance from devnet.
3. The user enters a memo and reviews the cluster, program, fee payer, message,
   and SOL movement.
4. Only after the explicit review confirmation does the app ask the wallet to
   sign. RPC preflight simulation remains enabled.
5. A successful signature links to Solana Explorer on devnet.

The Memo program stores public text in transaction logs. This example moves no
SOL, but the wallet still pays a small devnet transaction fee. Devnet SOL has no
real-world value.

## Project map

- `app/components/hello-solana.tsx` — wallet, balance, review, and memo UI
- `app/lib/solana-client.ts` — devnet client and Memo program plugins
- `app/lib/disposable-stack-polyfill.ts` — Node 22 compatibility for Kit cleanup
- `app/lib/format.ts` — display and input helpers
- `public/og.png` — project-specific social preview card
- `tests/rendered-html.test.mjs` — build-level and safety checks

Built with React, TypeScript, `@solana/kit` v7, Kit wallet/RPC plugins, and the
Codama-generated `@solana-program/memo` client.
