import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the Hello Solana learning experience", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Hello, Solana<\/title>/i);
  assert.match(html, /Put hello/);
  assert.match(html, /on Solana\./);
  assert.match(html, /Devnet only/);
  assert.match(html, /Connect a wallet/);
  assert.match(html, /No private keys touch this app\./);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape/i);
});

test("keeps transaction safety controls in the client", async () => {
  const [component, client] = await Promise.all([
    readFile(
      new URL("../app/components/hello-solana.tsx", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../app/lib/solana-client.ts", import.meta.url), "utf8"),
  ]);

  assert.match(component, /Review transaction/);
  assert.match(component, /Approve & open wallet/);
  assert.match(component, /SOL moved/);
  assert.match(component, /0 SOL/);
  assert.match(component, /connected\?\.signer/);
  assert.match(client, /walletSigner\(\{ chain: WALLET_CHAIN \}\)/);
  assert.match(client, /skipPreflight: false/);
  assert.match(client, /MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr/);
  assert.match(client, /disposable-stack-polyfill/);

  await assert.rejects(
    access(
      new URL(
        "../app/_sites-preview/SkeletonPreview.tsx",
        import.meta.url,
      ),
    ),
  );
});
