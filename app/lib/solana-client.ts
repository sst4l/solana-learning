import "./disposable-stack-polyfill";
import { createClient, type MicroLamports } from "@solana/kit";
import { memoProgram } from "@solana-program/memo";
import { solanaRpc } from "@solana/kit-plugin-rpc";
import { walletSigner } from "@solana/kit-plugin-wallet";

export const CLUSTER = "devnet" as const;
export const WALLET_CHAIN = "solana:devnet" as const;
export const DEFAULT_RPC_URL = "https://api.devnet.solana.com";
export const DEFAULT_RPC_SUBSCRIPTIONS_URL = "wss://api.devnet.solana.com";
export const MEMO_PROGRAM_ADDRESS =
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr";

export function createAppClient() {
  const rpcUrl =
    process.env.NEXT_PUBLIC_SOLANA_RPC_URL ?? DEFAULT_RPC_URL;
  const rpcSubscriptionsUrl =
    process.env.NEXT_PUBLIC_SOLANA_WS_URL ??
    DEFAULT_RPC_SUBSCRIPTIONS_URL;

  return createClient()
    .use(walletSigner({ chain: WALLET_CHAIN }))
    .use(
      solanaRpc({
        rpcUrl,
        rpcSubscriptionsUrl,
        skipPreflight: false,
        transactionConfig: {
          microLamportsPerComputeUnit: 1_000n as MicroLamports,
        },
      }),
    )
    .use(memoProgram());
}

export type AppClient = ReturnType<typeof createAppClient>;
