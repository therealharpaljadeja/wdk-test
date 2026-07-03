"use client";

import { type FormEvent, useState } from "react";
import { ArrowUpRight, Copy, ExternalLink, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { useWallet } from "@/context/wallet-context";
import { MONAD_MAINNET } from "@/lib/monad";
import { truncateAddress } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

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
    <Card className="border-violet-500/20 bg-card/80 backdrop-blur">
      <CardHeader className="gap-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle>Your balance</CardTitle>
            <CardDescription>Live balance from Monad mainnet</CardDescription>
          </div>
          <Badge variant="secondary">{MONAD_MAINNET.name}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="rounded-2xl border bg-gradient-to-br from-violet-500/10 via-background to-fuchsia-500/10 p-6">
          <p className="text-sm text-muted-foreground">Available</p>
          <div className="mt-2 flex items-end justify-between gap-4">
            <p className="text-4xl font-semibold tracking-tight">
              {balance} <span className="text-xl text-muted-foreground">{MONAD_MAINNET.symbol}</span>
            </p>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => refreshBalance()}
              disabled={isRefreshing}
            >
              <RefreshCw className={`size-4 ${isRefreshing ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">Wallet address</p>
          <div className="flex flex-col gap-3 rounded-xl border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-sm break-all">
              {address ? truncateAddress(address, 6) : "—"}
            </p>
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
                    Explorer
                  </a>
                </Button>
              ) : null}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
          Need test MON? Fund this address from another wallet on Monad mainnet,
          then refresh your balance.
        </div>
      </CardContent>
    </Card>
  );
}

export function SendPanel() {
  const { sendMon } = useWallet();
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
    <Card className="border-violet-500/20 bg-card/80 backdrop-blur">
      <CardHeader>
        <CardTitle>Send MON</CardTitle>
        <CardDescription>
          Transfer native MON to any address on Monad mainnet.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSend}>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="recipient">
              Recipient address
            </label>
            <input
              id="recipient"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="0x..."
              value={recipient}
              onChange={(event) => setRecipient(event.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="amount">
              Amount
            </label>
            <input
              id="amount"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="0.01"
              inputMode="decimal"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
            />
          </div>

          <Button type="submit" className="w-full" disabled={isSending}>
            <ArrowUpRight className="size-4" />
            {isSending ? "Sending..." : "Send MON"}
          </Button>
        </form>

        {txHash ? (
          <div className="mt-4 rounded-xl border bg-muted/30 p-4 text-sm">
            <p className="font-medium">Transaction hash</p>
            <a
              className="mt-2 inline-flex items-center gap-2 font-mono text-violet-400 break-all hover:underline"
              href={`${MONAD_MAINNET.explorerUrl}/tx/${txHash}`}
              target="_blank"
              rel="noreferrer"
            >
              {txHash}
              <ExternalLink className="size-4 shrink-0" />
            </a>
          </div>
        ) : null}
      </CardContent>
    </Card>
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
    <Card className="border-violet-500/20 bg-card/80 backdrop-blur">
      <CardHeader>
        <CardTitle>Receive MON</CardTitle>
        <CardDescription>
          Share this address to receive MON on Monad mainnet.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-2xl border bg-muted/30 p-6 text-center">
          <p className="text-sm text-muted-foreground">Your Monad address</p>
          <p className="mt-3 font-mono text-sm leading-7 break-all">{address}</p>
        </div>
        <Button type="button" className="w-full" onClick={copyAddress}>
          <Copy className="size-4" />
          Copy address
        </Button>
      </CardContent>
    </Card>
  );
}
