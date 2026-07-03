"use client";

import { type FormEvent, useState } from "react";
import {
  ArrowUpRight,
  Copy,
  ExternalLink,
  QrCode,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

import { useWallet } from "@/context/wallet-context";
import { MONAD_MAINNET } from "@/lib/monad";
import { truncateAddress } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

function PanelSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-6 rounded-xl border bg-card p-6">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

export function DashboardPanel() {
  const { address, balance, isRefreshing, refreshBalance } = useWallet();

  async function copyAddress() {
    if (!address) {
      return;
    }

    await navigator.clipboard.writeText(address);
    toast.success("Address copied");
  }

  return (
    <PanelSection
      title="Balance"
      description="Native MON on Monad mainnet"
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Available</p>
          <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight">
            {balance}
            <span className="ml-2 text-lg font-normal text-muted-foreground">
              {MONAD_MAINNET.symbol}
            </span>
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => refreshBalance()}
          disabled={isRefreshing}
          aria-label="Refresh balance"
        >
          <RefreshCw
            className={`size-4 ${isRefreshing ? "motion-safe:animate-spin" : ""}`}
          />
        </Button>
      </div>

      <Separator />

      <div className="space-y-3">
        <Label>Wallet address</Label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <code className="flex-1 rounded-lg border bg-secondary/40 px-3 py-2 font-mono text-sm break-all">
            {address ?? "—"}
          </code>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={copyAddress}>
              <Copy className="size-4" />
              Copy
            </Button>
            {address ? (
              <Button type="button" variant="outline" size="sm" asChild>
                <a
                  href={`${MONAD_MAINNET.explorerUrl}/address/${address}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink className="size-4" />
                  View
                </a>
              </Button>
            ) : null}
          </div>
        </div>
        {address ? (
          <p className="text-xs text-muted-foreground">
            Short: {truncateAddress(address, 6)}
          </p>
        ) : null}
      </div>

      <p className="rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground">
        Send MON to this address from another wallet, then refresh your balance.
      </p>
    </PanelSection>
  );
}

export function SendPanel() {
  const { sendMon, balance } = useWallet();
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [txHash, setTxHash] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  async function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSending(true);
    setTxHash(null);

    try {
      const hash = await sendMon(recipient.trim(), amount.trim());
      setTxHash(hash);
      setRecipient("");
      setAmount("");
      toast.success("Transaction sent");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Transaction failed");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <PanelSection
      title="Send MON"
      description="Transfer native MON to any address on Monad mainnet"
    >
      <form className="space-y-5" onSubmit={handleSend}>
        <div className="space-y-2">
          <Label htmlFor="recipient">Recipient address</Label>
          <Input
            id="recipient"
            placeholder="0x…"
            value={recipient}
            onChange={(event) => setRecipient(event.target.value)}
            className="font-mono"
            required
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="amount">Amount</Label>
            <span className="text-xs text-muted-foreground">
              Available: {balance} {MONAD_MAINNET.symbol}
            </span>
          </div>
          <Input
            id="amount"
            placeholder="0.01"
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            required
          />
        </div>

        <Button type="submit" className="w-full" disabled={isSending}>
          <ArrowUpRight className="size-4" />
          {isSending ? "Sending…" : "Send MON"}
        </Button>
      </form>

      {txHash ? (
        <div className="rounded-lg border bg-secondary/30 p-4 text-sm">
          <p className="font-medium">Transaction hash</p>
          <a
            className="mt-2 inline-flex items-start gap-2 font-mono text-sm text-primary break-all hover:underline"
            href={`${MONAD_MAINNET.explorerUrl}/tx/${txHash}`}
            target="_blank"
            rel="noreferrer"
          >
            {txHash}
            <ExternalLink className="mt-0.5 size-4 shrink-0" />
          </a>
        </div>
      ) : null}
    </PanelSection>
  );
}

export function ReceivePanel() {
  const { address } = useWallet();

  async function copyAddress() {
    if (!address) {
      return;
    }

    await navigator.clipboard.writeText(address);
    toast.success("Address copied");
  }

  return (
    <PanelSection
      title="Receive MON"
      description="Share this address to receive MON on Monad mainnet"
    >
      <div className="flex flex-col items-center gap-4 rounded-lg border bg-secondary/30 px-4 py-8 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <QrCode className="size-7" aria-hidden="true" />
        </div>
        <div className="w-full space-y-2">
          <p className="text-sm text-muted-foreground">Your address</p>
          <code className="block font-mono text-sm leading-relaxed break-all">
            {address}
          </code>
        </div>
      </div>

      <Button type="button" className="w-full" onClick={copyAddress}>
        <Copy className="size-4" />
        Copy address
      </Button>
    </PanelSection>
  );
}
