"use client";

import { useState } from "react";
import { Copy, Eye, EyeOff, KeyRound, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { useWallet } from "@/context/wallet-context";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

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
      toast.success("Wallet created on Monad mainnet");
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
      <Card className="border-violet-500/20 bg-card/80 backdrop-blur">
        <CardHeader>
          <CardTitle>Save your recovery phrase</CardTitle>
          <CardDescription>
            Write these 12 words down offline. Anyone with this phrase can access
            your funds.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <KeyRound className="size-4" />
            <AlertTitle>Self-custody wallet</AlertTitle>
            <AlertDescription>
              This MVP stores your phrase in browser local storage for convenience.
              Do not use it with real funds until you add stronger security.
            </AlertDescription>
          </Alert>

          <div className="rounded-xl border bg-muted/40 p-4">
            <div className="mb-3 flex items-center justify-between">
              <Label>Recovery phrase</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowSeed((value) => !value)}
              >
                {showSeed ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                {showSeed ? "Hide" : "Reveal"}
              </Button>
            </div>
            <p className="font-mono text-sm leading-7 break-words">
              {showSeed ? generatedSeed : "•••• •••• •••• •••• •••• •••• •••• •••• •••• •••• •••• ••••"}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="outline" onClick={copySeedPhrase}>
              <Copy className="size-4" />
              Copy phrase
            </Button>
            <Button type="button" onClick={() => setGeneratedSeed(null)}>
              Continue to wallet
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-violet-500/20 bg-card/80 backdrop-blur">
      <CardHeader>
        <CardTitle>Get started</CardTitle>
        <CardDescription>
          Create a new Monad wallet or import an existing recovery phrase using
          Tether WDK.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="create">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="create">Create</TabsTrigger>
            <TabsTrigger value="import">Import</TabsTrigger>
          </TabsList>

          <TabsContent value="create" className="mt-6 space-y-4">
            <p className="text-sm text-muted-foreground">
              Generate a fresh 12-word recovery phrase and derive your Monad
              address instantly.
            </p>
            <Button
              type="button"
              className="w-full"
              onClick={handleCreateWallet}
              disabled={isCreating}
            >
              <Sparkles className="size-4" />
              {isCreating ? "Creating wallet..." : "Create new wallet"}
            </Button>
          </TabsContent>

          <TabsContent value="import" className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="seed-phrase">Recovery phrase</Label>
              <Textarea
                id="seed-phrase"
                placeholder="word1 word2 word3 ..."
                value={importSeed}
                onChange={(event) => setImportSeed(event.target.value)}
                rows={4}
              />
            </div>
            <Button
              type="button"
              className="w-full"
              onClick={handleImportWallet}
              disabled={isImporting || importSeed.trim().length === 0}
            >
              {isImporting ? "Importing..." : "Import wallet"}
            </Button>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
