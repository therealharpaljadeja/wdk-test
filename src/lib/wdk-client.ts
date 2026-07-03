import WDK from "@tetherto/wdk";
import WalletManagerEvm, {
  type WalletAccountEvm,
} from "@tetherto/wdk-wallet-evm";

import { MONAD_MAINNET, createEip1193FetchProvider } from "@/lib/monad";

const monadWalletConfig = {
  provider: createEip1193FetchProvider(MONAD_MAINNET.rpcUrl),
  chainId: MONAD_MAINNET.chainId,
} as const;

export function createMonadWallet(seedPhrase: string) {
  return new WalletManagerEvm(seedPhrase, monadWalletConfig);
}

export async function getMonadAccount(
  wallet: WalletManagerEvm,
  accountIndex = 0,
): Promise<WalletAccountEvm> {
  return wallet.getAccount(accountIndex);
}

export async function previewWalletAddress(seedPhrase: string) {
  const wallet = createMonadWallet(seedPhrase);

  try {
    const account = await wallet.getAccount(0);
    return account.address;
  } finally {
    wallet.dispose();
  }
}

export function generateSeedPhrase() {
  return WDK.getRandomSeedPhrase();
}

export function isValidSeedPhrase(seedPhrase: string) {
  return WDK.isValidSeed(seedPhrase.trim());
}

export function disposeMonadWallet(wallet: WalletManagerEvm | null) {
  wallet?.dispose();
}
