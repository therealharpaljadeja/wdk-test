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
      <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">
        Loading wallet...
      </div>
    ),
  },
);

export function WalletShell() {
  return (
    <WalletProvider>
      <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(139,92,246,0.18),_transparent_35%),linear-gradient(to_bottom,_#09090b,_#111827)]">
        <WalletApp />
      </main>
      <Toaster richColors position="top-right" />
    </WalletProvider>
  );
}
