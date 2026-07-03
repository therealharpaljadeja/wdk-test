import { MONAD_MAINNET } from "@/lib/monad";

export function buildSeedPhraseBackupFile(seedPhrase: string, address?: string | null) {
  const createdAt = new Date().toISOString();

  return [
    "Monad Wallet — Recovery Phrase Backup",
    "=====================================",
    "",
    "Network: Monad Mainnet",
    `Chain ID: ${MONAD_MAINNET.chainId}`,
    address ? `Address: ${address}` : "Address: (available after wallet unlock)",
    `Created: ${createdAt}`,
    "",
    "Recovery phrase (12 words):",
    seedPhrase,
    "",
    "IMPORTANT:",
    "- Anyone with this phrase can access your funds.",
    "- Store this file offline in a secure location.",
    "- Never share it or upload it to cloud services.",
    "- If you lose this phrase, your wallet cannot be recovered.",
    "",
  ].join("\n");
}

export function downloadSeedPhraseBackup(
  seedPhrase: string,
  address?: string | null,
) {
  const content = buildSeedPhraseBackupFile(seedPhrase, address);
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const dateStamp = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = `monad-wallet-backup-${dateStamp}.txt`;
  link.click();
  URL.revokeObjectURL(url);
}
