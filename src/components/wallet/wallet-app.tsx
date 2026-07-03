"use client";

import { LogOut, Wallet } from "lucide-react";

import { useWallet } from "@/context/wallet-context";
import { MONAD_MAINNET } from "@/lib/monad";
import { OnboardingPanel } from "@/components/wallet/onboarding-panel";
import {
  DashboardPanel,
  ReceivePanel,
  SendPanel,
} from "@/components/wallet/wallet-panels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function WalletLoadingState() {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-10">
      <div className="space-y-3">
        <div className="h-8 w-40 animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-56 animate-pulse rounded-md bg-muted" />
      </div>
      <div className="h-64 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}

export function WalletApp() {
  const { isReady, isUnlocked, lockWallet } = useWallet();

  if (!isReady) {
    return <WalletLoadingState />;
  }

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col px-4 py-8 sm:py-10">
      <header className="mb-8 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <Wallet className="size-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">Monad Wallet</h1>
            <p className="text-sm text-muted-foreground">
              Self-custodial · Tether WDK
            </p>
          </div>
        </div>

        {isUnlocked ? (
          <Button type="button" variant="ghost" size="sm" onClick={lockWallet}>
            <LogOut className="size-4" />
            Lock
          </Button>
        ) : null}
      </header>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <Badge variant="secondary" className="font-normal">
          {MONAD_MAINNET.name}
        </Badge>
        <Badge variant="outline" className="font-mono font-normal">
          ID {MONAD_MAINNET.chainId}
        </Badge>
        <Badge
          variant="outline"
          className="border-accent/30 bg-accent/10 font-normal text-accent"
        >
          {MONAD_MAINNET.symbol}
        </Badge>
      </div>

      {!isUnlocked ? (
        <OnboardingPanel />
      ) : (
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="mb-6 grid h-10 w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="send">Send</TabsTrigger>
            <TabsTrigger value="receive">Receive</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-0 focus-visible:outline-none">
            <DashboardPanel />
          </TabsContent>
          <TabsContent value="send" className="mt-0 focus-visible:outline-none">
            <SendPanel />
          </TabsContent>
          <TabsContent value="receive" className="mt-0 focus-visible:outline-none">
            <ReceivePanel />
          </TabsContent>
        </Tabs>
      )}

      <Separator className="mt-10" />
      <p className="mt-4 text-center text-xs text-muted-foreground">
        Keys stay in your browser. Never share your recovery phrase.
      </p>
    </div>
  );
}
