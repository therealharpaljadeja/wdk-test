"use client";

import { useState } from "react";
import { Copy, Eye, EyeOff, KeyRound, Plus, Upload } from "lucide-react";
import { toast } from "sonner";

import { useWallet } from "@/context/wallet-context";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

function SeedWordGrid({ phrase, hidden }: { phrase: string; hidden: boolean }) {
  const words = phrase.split(" ");

  return (
    <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {words.map((word, index) => (
        <li
          key={`${index}-${word}`}
          className="flex items-center gap-2 rounded-lg border bg-secondary/50 px-3 py-2 font-mono text-sm"
        >
          <span className="w-5 shrink-0 text-xs text-muted-foreground">
            {index + 1}
          </span>
          <span>{hidden ? "••••••" : word}</span>
        </li>
      ))}
    </ol>
  );
}

export function OnboardingPanel() {
  const { createWallet, importWallet } = useWallet();
  const [generatedSeed, setGeneratedSeed] = useState<string | null>(null);
  const [importSeed, setImportSeed] = useState("");
  const [showSeed, setShowSeed] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  async function handleCreateWallet() {
    setIsCreating(true);

    try {
      const seedPhrase = await createWallet();
      setGeneratedSeed(seedPhrase);
      toast.success("Wallet created");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create wallet");
    } finally {
      setIsCreating(false);
    }
  }

  async function handleImportWallet() {
    setIsImporting(true);

    try {
      await importWallet(importSeed);
      toast.success("Wallet imported");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to import wallet");
    } finally {
      setIsImporting(false);
    }
  }

  async function copySeedPhrase() {
    if (!generatedSeed) {
      return;
    }

    await navigator.clipboard.writeText(generatedSeed);
    toast.success("Recovery phrase copied");
  }

  if (generatedSeed) {
    return (
      <section className="space-y-6 rounded-xl border bg-card p-6">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">Back up your recovery phrase</h2>
          <p className="text-sm text-muted-foreground">
            Write these 12 words down offline. Anyone with this phrase can access
            your funds.
          </p>
        </div>

        <Alert>
          <KeyRound className="size-4" />
          <AlertTitle>MVP security notice</AlertTitle>
          <AlertDescription>
            This demo stores your phrase in browser local storage. Do not use
            with real funds until you add encrypted storage or a hardware wallet.
          </AlertDescription>
        </Alert>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Recovery phrase</Label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowSeed((value) => !value)}
            >
              {showSeed ? (
                <>
                  <EyeOff className="size-4" />
                  Hide
                </>
              ) : (
                <>
                  <Eye className="size-4" />
                  Reveal
                </>
              )}
            </Button>
          </div>
          <SeedWordGrid phrase={generatedSeed} hidden={!showSeed} />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button type="button" variant="outline" onClick={copySeedPhrase}>
            <Copy className="size-4" />
            Copy phrase
          </Button>
          <Button type="button" className="sm:flex-1" onClick={() => setGeneratedSeed(null)}>
            I saved it — open wallet
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-xl border bg-card p-6">
      <div className="mb-6 space-y-1">
        <h2 className="text-lg font-semibold">Set up your wallet</h2>
        <p className="text-sm text-muted-foreground">
          Create a new Monad address or restore one from a recovery phrase.
        </p>
      </div>

      <Tabs defaultValue="create">
        <TabsList className="mb-6 grid h-10 w-full grid-cols-2">
          <TabsTrigger value="create">Create</TabsTrigger>
          <TabsTrigger value="import">Import</TabsTrigger>
        </TabsList>

        <TabsContent value="create" className="mt-0 space-y-4 focus-visible:outline-none">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Generates a fresh 12-word phrase and derives your Monad mainnet
            address with Tether WDK.
          </p>
          <Button
            type="button"
            className="w-full"
            onClick={handleCreateWallet}
            disabled={isCreating}
          >
            <Plus className="size-4" />
            {isCreating ? "Creating wallet…" : "Create new wallet"}
          </Button>
        </TabsContent>

        <TabsContent value="import" className="mt-0 space-y-4 focus-visible:outline-none">
          <div className="space-y-2">
            <Label htmlFor="seed-phrase">Recovery phrase</Label>
            <Textarea
              id="seed-phrase"
              placeholder="Enter your 12 words separated by spaces"
              value={importSeed}
              onChange={(event) => setImportSeed(event.target.value)}
              rows={4}
              className="font-mono text-sm"
            />
          </div>
          <Button
            type="button"
            className="w-full"
            onClick={handleImportWallet}
            disabled={isImporting || importSeed.trim().length === 0}
          >
            <Upload className="size-4" />
            {isImporting ? "Importing…" : "Import wallet"}
          </Button>
        </TabsContent>
      </Tabs>
    </section>
  );
}
