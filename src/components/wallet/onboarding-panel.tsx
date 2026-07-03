"use client";

import { useEffect, useState } from "react";
import {
  Copy,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  Upload,
} from "lucide-react";
import { toast } from "sonner";

import { useWallet } from "@/context/wallet-context";
import { previewWalletAddress } from "@/lib/wdk-client";
import { downloadSeedPhraseBackup } from "@/lib/wallet-backup";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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

function WalletBackupPanel({
  seedPhrase,
  onComplete,
  onCancel,
}: {
  seedPhrase: string;
  onComplete: () => void;
  onCancel: () => void;
}) {
  const { importWallet } = useWallet();
  const [showSeed, setShowSeed] = useState(false);
  const [hasCopied, setHasCopied] = useState(false);
  const [hasDownloaded, setHasDownloaded] = useState(false);
  const [confirmedBackup, setConfirmedBackup] = useState(false);
  const [previewAddress, setPreviewAddress] = useState<string | null>(null);
  const [isFinishing, setIsFinishing] = useState(false);

  useEffect(() => {
    previewWalletAddress(seedPhrase)
      .then(setPreviewAddress)
      .catch(() => setPreviewAddress(null));
  }, [seedPhrase]);

  const hasSavedOffline = hasCopied || hasDownloaded;
  const canContinue =
    showSeed && hasSavedOffline && confirmedBackup && !isFinishing;

  const steps = [
    {
      label: "Reveal your recovery phrase",
      done: showSeed,
    },
    {
      label: "Copy or download a backup",
      done: hasSavedOffline,
    },
    {
      label: "Confirm you saved it offline",
      done: confirmedBackup,
    },
  ];

  async function copySeedPhrase() {
    await navigator.clipboard.writeText(seedPhrase);
    setHasCopied(true);
    toast.success("Recovery phrase copied");
  }

  function handleDownloadBackup() {
    downloadSeedPhraseBackup(seedPhrase, previewAddress);
    setHasDownloaded(true);
    toast.success("Backup file downloaded");
  }

  async function handleCompleteBackup() {
    setIsFinishing(true);

    try {
      await importWallet(seedPhrase);
      toast.success("Wallet backed up and ready");
      onComplete();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to finish setup");
    } finally {
      setIsFinishing(false);
    }
  }

  return (
    <section className="space-y-6 rounded-xl border bg-card p-6">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">Back up your wallet</h2>
        <p className="text-sm text-muted-foreground">
          Save your recovery phrase before using this wallet. Without it, you
          cannot restore access if you lock the app or clear browser data.
        </p>
      </div>

      <Alert>
        <KeyRound className="size-4" />
        <AlertTitle>Complete all 3 steps below to open your wallet</AlertTitle>
        <AlertDescription>
          Do not store your phrase in screenshots, email, or chat. Keep it
          offline in a place only you can access.
        </AlertDescription>
      </Alert>

      <ol className="space-y-2 rounded-lg border bg-secondary/20 p-4 text-sm">
        {steps.map((step, index) => (
          <li key={step.label} className="flex items-center gap-3">
            <span
              className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium ${
                step.done
                  ? "bg-primary text-primary-foreground"
                  : "border border-border text-muted-foreground"
              }`}
            >
              {step.done ? "✓" : index + 1}
            </span>
            <span className={step.done ? "text-foreground" : "text-muted-foreground"}>
              {step.label}
            </span>
          </li>
        ))}
      </ol>

      {previewAddress ? (
        <div className="space-y-2">
          <Label>Your wallet address</Label>
          <code className="block rounded-lg border bg-secondary/40 px-3 py-2 font-mono text-sm break-all">
            {previewAddress}
          </code>
        </div>
      ) : null}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Recovery phrase (12 words)</Label>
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

        {!showSeed ? (
          <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
            Reveal your phrase to continue. Make sure no one else can see your
            screen.
          </p>
        ) : (
          <SeedWordGrid phrase={seedPhrase} hidden={false} />
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Button
          type="button"
          variant="outline"
          onClick={copySeedPhrase}
          disabled={!showSeed}
        >
          <Copy className="size-4" />
          Copy phrase
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleDownloadBackup}
          disabled={!showSeed}
        >
          <Download className="size-4" />
          Download backup file
        </Button>
      </div>

      <div className="flex items-start gap-3 rounded-lg border bg-secondary/30 p-4">
        <Checkbox
          id="backup-confirm"
          checked={confirmedBackup}
          onCheckedChange={(checked) => setConfirmedBackup(checked === true)}
          disabled={!showSeed || !hasSavedOffline}
        />
        <Label
          htmlFor="backup-confirm"
          className="cursor-pointer text-sm leading-relaxed font-normal"
        >
          I have saved my recovery phrase offline and understand that losing it
          means permanent loss of wallet access.
        </Label>
      </div>

      {!showSeed ? (
        <p className="text-xs text-muted-foreground">
          Start with step 1: click <strong className="text-foreground">Reveal</strong>{" "}
          above to show your 12 words.
        </p>
      ) : !hasSavedOffline ? (
        <p className="text-xs text-muted-foreground">
          Step 2: click <strong className="text-foreground">Copy phrase</strong> or{" "}
          <strong className="text-foreground">Download backup file</strong>, then
          check the confirmation box.
        </p>
      ) : !confirmedBackup ? (
        <p className="text-xs text-muted-foreground">
          Step 3: check the confirmation box, then open your wallet.
        </p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel setup
        </Button>
        <Button
          type="button"
          className="sm:flex-1"
          disabled={!canContinue}
          onClick={handleCompleteBackup}
        >
          {isFinishing ? "Finishing setup…" : "I've backed up — open wallet"}
        </Button>
      </div>
    </section>
  );
}

export function OnboardingPanel() {
  const { generateWallet, importWallet } = useWallet();
  const [pendingSeed, setPendingSeed] = useState<string | null>(null);
  const [importSeed, setImportSeed] = useState("");
  const [isImporting, setIsImporting] = useState(false);

  function handleStartCreateWallet() {
    const seedPhrase = generateWallet();
    setPendingSeed(seedPhrase);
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

  if (pendingSeed) {
    return (
      <WalletBackupPanel
        seedPhrase={pendingSeed}
        onComplete={() => setPendingSeed(null)}
        onCancel={() => setPendingSeed(null)}
      />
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
            Generates a fresh 12-word phrase. You will be asked to back it up
            before the wallet is saved in this browser.
          </p>
          <Button type="button" className="w-full" onClick={handleStartCreateWallet}>
            <Plus className="size-4" />
            Create new wallet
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
