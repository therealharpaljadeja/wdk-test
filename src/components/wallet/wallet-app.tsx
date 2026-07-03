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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function WalletApp() {
  const { isReady, isUnlocked, lockWallet } = useWallet();

  if (!isReady) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">
        Loading wallet...
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10">
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
            <Wallet className="size-5" />
          </div>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Monad Wallet</h1>
            <p className="text-sm text-muted-foreground">
              Self-custodial MVP powered by Tether WDK
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">Chain ID {MONAD_MAINNET.chainId}</Badge>
          <Badge variant="outline">{MONAD_MAINNET.symbol}</Badge>
          <Badge variant="outline">WDK EVM</Badge>
        </div>
      </header>

      {!isUnlocked ? (
        <OnboardingPanel />
      ) : (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button type="button" variant="outline" onClick={lockWallet}>
              <LogOut className="size-4" />
              Lock wallet
            </Button>
          </div>

          <Tabs defaultValue="overview">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="send">Send</TabsTrigger>
              <TabsTrigger value="receive">Receive</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-6">
              <DashboardPanel />
            </TabsContent>
            <TabsContent value="send" className="mt-6">
              <SendPanel />
            </TabsContent>
            <TabsContent value="receive" className="mt-6">
              <ReceivePanel />
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  );
}
