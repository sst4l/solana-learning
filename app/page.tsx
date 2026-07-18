import type { Metadata } from "next";
import { HelloSolana } from "./components/hello-solana";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Hello, Solana",
  description:
    "Connect a devnet wallet, check your balance, and write Hello, Solana on-chain.",
};

export default function Home() {
  return (
    <Providers>
      <HelloSolana />
    </Providers>
  );
}
