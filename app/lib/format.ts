const LAMPORTS_PER_SOL = 1_000_000_000n;

export function formatSol(lamports: bigint): string {
  const whole = lamports / LAMPORTS_PER_SOL;
  const fraction = (lamports % LAMPORTS_PER_SOL)
    .toString()
    .padStart(9, "0")
    .slice(0, 4)
    .replace(/0+$/, "");

  return fraction ? `${whole}.${fraction}` : whole.toString();
}

export function shortenAddress(value: string, visible = 4): string {
  if (value.length <= visible * 2 + 1) return value;
  return `${value.slice(0, visible)}…${value.slice(-visible)}`;
}

export function memoByteLength(value: string): number {
  return new TextEncoder().encode(value).length;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error && /user rejected/i.test(error.message)) {
    return "The wallet request was cancelled. Nothing was sent.";
  }

  const message = error instanceof Error ? error.message : String(error);
  return message.length > 180 ? `${message.slice(0, 180)}…` : message;
}
