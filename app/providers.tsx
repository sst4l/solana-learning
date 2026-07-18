"use client";

import { ClientProvider } from "@solana/react";
import { useMemo, type ReactNode } from "react";
import { createAppClient } from "./lib/solana-client";

export function Providers({ children }: { children: ReactNode }) {
  const client = useMemo(() => createAppClient(), []);

  return <ClientProvider client={client}>{children}</ClientProvider>;
}
