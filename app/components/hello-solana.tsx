"use client";

import { address, type Lamports } from "@solana/kit";
import {
  useConnect,
  useConnectedWallet,
  useDisconnect,
  useWallets,
  useWalletStatus,
} from "@solana/kit-plugin-wallet/react";
import { useClient } from "@solana/react";
import { useCallback, useEffect, useState } from "react";
import {
  formatSol,
  getErrorMessage,
  memoByteLength,
  shortenAddress,
} from "../lib/format";
import {
  CLUSTER,
  MEMO_PROGRAM_ADDRESS,
  type AppClient,
} from "../lib/solana-client";

const MAX_MEMO_BYTES = 180;

export function HelloSolana() {
  const client = useClient<AppClient>();
  const wallets = useWallets();
  const connected = useConnectedWallet();
  const walletStatus = useWalletStatus();
  const { dispatch: connect, error: connectError } = useConnect();
  const { dispatch: disconnect } = useDisconnect();

  const [memo, setMemo] = useState("Hello, Solana!");
  const [balance, setBalance] = useState<Lamports | null>(null);
  const [balanceAddress, setBalanceAddress] = useState<string | null>(null);
  const [balanceError, setBalanceError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [signature, setSignature] = useState<string | null>(null);

  const walletAddress = connected?.account.address;
  const bytes = memoByteLength(memo);
  const canReview = Boolean(
    connected?.signer && memo.trim() && bytes <= MAX_MEMO_BYTES,
  );

  const requestBalance = useCallback(async () => {
    if (!walletAddress) return null;
    const { value } = await client.rpc
      .getBalance(address(walletAddress))
      .send();
    return value;
  }, [client, walletAddress]);

  useEffect(() => {
    if (!walletAddress) return;
    let cancelled = false;

    void (async () => {
      try {
        const value = await requestBalance();
        if (!cancelled && value != null) {
          setBalance(value);
          setBalanceAddress(walletAddress);
          setBalanceError(null);
        }
      } catch (error) {
        if (!cancelled) setBalanceError(getErrorMessage(error));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [requestBalance, walletAddress]);

  const refreshBalance = async () => {
    setIsRefreshing(true);
    try {
      const value = await requestBalance();
      if (value != null && walletAddress) {
        setBalance(value);
        setBalanceAddress(walletAddress);
        setBalanceError(null);
      }
    } catch (error) {
      setBalanceError(getErrorMessage(error));
    } finally {
      setIsRefreshing(false);
    }
  };

  const sendMemo = async () => {
    const signer = connected?.signer;
    if (!signer || !canReview) return;

    setIsSending(true);
    setSendError(null);
    setSignature(null);

    try {
      // The RPC client keeps preflight simulation enabled. The wallet still
      // presents its own final approval before signing and broadcasting.
      const result = await client.memo.instructions
        .addMemo({ memo: memo.trim(), signers: [signer] })
        .sendTransaction();
      setSignature(result.context.signature);
      setIsReviewing(false);
      void refreshBalance();
    } catch (error) {
      setSendError(getErrorMessage(error));
    } finally {
      setIsSending(false);
    }
  };

  const explorerTransactionUrl = signature
    ? `https://explorer.solana.com/tx/${signature}?cluster=${CLUSTER}`
    : null;
  const explorerAddressUrl = walletAddress
    ? `https://explorer.solana.com/address/${walletAddress}?cluster=${CLUSTER}`
    : null;

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Hello Solana home">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>Hello, Solana</span>
        </a>

        <div className="network-pill" aria-label="Current network: devnet">
          <span className="network-dot" aria-hidden="true" />
          Devnet only
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">Lesson 01 · Your first on-chain hello</p>
          <h1>
            Put hello
            <br />
            <span>on Solana.</span>
          </h1>
          <p className="hero-intro">
            Connect a browser wallet, read its devnet balance, then write a
            tiny public message with Solana&apos;s Memo program.
          </p>

          <ol className="steps" aria-label="Dapp learning steps">
            <li>
              <span>01</span>
              <div>
                <strong>Connect</strong>
                <p>Your wallet stays in control of its keys.</p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <strong>Review</strong>
                <p>See exactly what the transaction will do.</p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <strong>Sign</strong>
                <p>Your wallet gives the final approval.</p>
              </div>
            </li>
          </ol>
        </div>

        <section className="dapp-card" aria-labelledby="dapp-title">
          <div className="card-topline">
            <div>
              <p className="card-kicker">Interactive demo</p>
              <h2 id="dapp-title">Hello console</h2>
            </div>
            <span className="card-index">SOL / 01</span>
          </div>

          {!connected ? (
            <div className="connect-state" data-testid="connect-state">
              <div className="terminal-art" aria-hidden="true">
                <span>&gt; cluster</span>
                <strong>devnet</strong>
                <span>&gt; wallet</span>
                <strong className="waiting">waiting_</strong>
              </div>

              <div className="connect-copy">
                <h3>Connect a wallet</h3>
                <p>
                  Choose any Wallet Standard-compatible Solana wallet detected
                  by your browser.
                </p>
              </div>

              <div className="wallet-list" aria-label="Available wallets">
                {wallets.length > 0 ? (
                  wallets.map((wallet) => (
                    <button
                      className="wallet-button"
                      disabled={walletStatus === "connecting"}
                      key={wallet.name}
                      onClick={() => connect(wallet)}
                      type="button"
                    >
                      <span>{wallet.name}</span>
                      <span aria-hidden="true">↗</span>
                    </button>
                  ))
                ) : (
                  <div className="no-wallets">
                    <strong>No wallet detected yet</strong>
                    <span>
                      Install Phantom, Solflare, Backpack, or another Solana
                      wallet, then refresh this page.
                    </span>
                  </div>
                )}
              </div>

              {walletStatus === "connecting" ? (
                <p className="inline-status" role="status">
                  Waiting for your wallet…
                </p>
              ) : null}
              {connectError ? (
                <p className="error-message" role="alert">
                  {getErrorMessage(connectError)}
                </p>
              ) : null}
            </div>
          ) : (
            <div className="connected-state" data-testid="connected-state">
              <div className="wallet-summary">
                <div>
                  <p>Connected wallet</p>
                  <a
                    href={explorerAddressUrl ?? undefined}
                    rel="noreferrer"
                    target="_blank"
                    title={walletAddress}
                  >
                    {shortenAddress(walletAddress ?? "")}
                  </a>
                </div>
                <button
                  className="text-button"
                  onClick={() => {
                    setBalance(null);
                    setBalanceAddress(null);
                    disconnect();
                  }}
                  type="button"
                >
                  Disconnect
                </button>
              </div>

              <div className="balance-panel">
                <div>
                  <p>Devnet balance</p>
                  <strong>
                    {balance == null || balanceAddress !== walletAddress
                      ? "—"
                      : formatSol(balance)}
                    <span> SOL</span>
                  </strong>
                </div>
                <button
                  aria-label="Refresh devnet balance"
                  className="refresh-button"
                  disabled={isRefreshing}
                  onClick={() => void refreshBalance()}
                  type="button"
                >
                  {isRefreshing ? "Refreshing…" : "Refresh"}
                </button>
              </div>
              {balanceError ? (
                <p className="error-message" role="alert">
                  {balanceError}
                </p>
              ) : null}

              {!isReviewing ? (
                <div className="memo-form">
                  <label htmlFor="memo">Your public memo</label>
                  <textarea
                    id="memo"
                    onChange={(event) => {
                      setMemo(event.target.value);
                      setSendError(null);
                      setSignature(null);
                    }}
                    rows={3}
                    value={memo}
                  />
                  <div className="field-meta">
                    <span>Visible forever on devnet</span>
                    <span className={bytes > MAX_MEMO_BYTES ? "over-limit" : ""}>
                      {bytes}/{MAX_MEMO_BYTES} bytes
                    </span>
                  </div>
                  <button
                    className="primary-button"
                    disabled={!canReview}
                    onClick={() => setIsReviewing(true)}
                    type="button"
                  >
                    Review transaction
                  </button>
                </div>
              ) : (
                <div className="review-panel" data-testid="transaction-review">
                  <div className="review-heading">
                    <div>
                      <p className="card-kicker">Before you sign</p>
                      <h3>Transaction review</h3>
                    </div>
                    <span>Devnet</span>
                  </div>

                  <dl>
                    <div>
                      <dt>Action</dt>
                      <dd>Post a public memo</dd>
                    </div>
                    <div>
                      <dt>Message</dt>
                      <dd className="memo-preview">“{memo.trim()}”</dd>
                    </div>
                    <div>
                      <dt>SOL moved</dt>
                      <dd>0 SOL</dd>
                    </div>
                    <div>
                      <dt>Fee payer</dt>
                      <dd title={walletAddress}>
                        {shortenAddress(walletAddress ?? "", 5)}
                      </dd>
                    </div>
                    <div>
                      <dt>Program</dt>
                      <dd title={MEMO_PROGRAM_ADDRESS}>SPL Memo</dd>
                    </div>
                  </dl>

                  <p className="review-note">
                    A small devnet network fee applies. RPC preflight simulation
                    is enabled, and your wallet will ask once more before signing.
                  </p>

                  <div className="review-actions">
                    <button
                      className="secondary-button"
                      disabled={isSending}
                      onClick={() => setIsReviewing(false)}
                      type="button"
                    >
                      Back
                    </button>
                    <button
                      className="primary-button"
                      disabled={isSending}
                      onClick={() => void sendMemo()}
                      type="button"
                    >
                      {isSending ? "Opening wallet…" : "Approve & open wallet"}
                    </button>
                  </div>
                </div>
              )}

              {sendError ? (
                <p className="error-message" role="alert">
                  {sendError}
                </p>
              ) : null}
              {signature && explorerTransactionUrl ? (
                <div className="success-message" role="status">
                  <div>
                    <strong>Hello is on-chain.</strong>
                    <span>{shortenAddress(signature, 8)}</span>
                  </div>
                  <a href={explorerTransactionUrl} rel="noreferrer" target="_blank">
                    View transaction ↗
                  </a>
                </div>
              ) : null}
            </div>
          )}

          <footer className="card-footer">
            <span>No private keys touch this app.</span>
            <a href="https://faucet.solana.com" rel="noreferrer" target="_blank">
              Need devnet SOL? Open faucet ↗
            </a>
          </footer>
        </section>
      </section>

      <footer className="page-footer">
        <p>Built for learning. Devnet tokens have no real-world value.</p>
        <a
          href="https://solana.com/docs"
          rel="noreferrer"
          target="_blank"
        >
          Read the Solana docs ↗
        </a>
      </footer>
    </main>
  );
}
