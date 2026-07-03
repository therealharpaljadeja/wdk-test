"use client";

import dynamic from "next/dynamic";

import { WalletProvider } from "@/context/wallet-context";
import { Toaster } from "@/components/ui/sonner";

const WalletApp = dynamic(
  () =>
    import("@/components/wallet/wallet-app").then((module) => module.WalletApp),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-10">
        <div className="space-y-3">
          <div className="h-8 w-40 animate-pulse rounded-md bg-muted" />
          <div className="h-4 w-56 animate-pulse rounded-md bg-muted" />
        </div>
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    ),
  },
);

export function WalletShell() {
  return (
    <WalletProvider>
      <main className="relative min-h-screen bg-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,oklch(0.22_0.01_230_/_0.35)_1px,transparent_1px),linear-gradient(to_bottom,oklch(0.22_0.01_230_/_0.35)_1px,transparent_1px)] bg-size-[3rem_3rem] mask-[radial-gradient(ellipse_at_top,black,transparent_70%)]"
        />
        <div className="relative">
          <WalletApp />
        </div>
      </main>
      <Toaster richColors position="top-right" />
    </WalletProvider>
  );
}
