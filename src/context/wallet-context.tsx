"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { WalletAccountEvm } from "@tetherto/wdk-wallet-evm";
import type WalletManagerEvm from "@tetherto/wdk-wallet-evm";

import { formatMon, parseMon } from "@/lib/format";
import {
  clearStoredSeedPhrase,
  loadStoredSeedPhrase,
  saveSeedPhrase,
} from "@/lib/wallet-storage";
import {
  createMonadWallet,
  disposeMonadWallet,
  generateSeedPhrase,
  getMonadAccount,
  isValidSeedPhrase,
} from "@/lib/wdk-client";

type WalletContextValue = {
  isReady: boolean;
  isUnlocked: boolean;
  address: string | null;
  balance: string;
  balanceRaw: bigint | null;
  isRefreshing: boolean;
  refreshBalance: () => Promise<void>;
  createWallet: () => Promise<string>;
  importWallet: (seedPhrase: string) => Promise<void>;
  lockWallet: () => void;
  sendMon: (to: string, amount: string) => Promise<string>;
};

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const walletRef = useRef<WalletManagerEvm | null>(null);
  const accountRef = useRef<WalletAccountEvm | null>(null);

  const [isReady, setIsReady] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [balanceRaw, setBalanceRaw] = useState<bigint | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const disposeWallet = useCallback(() => {
    disposeMonadWallet(walletRef.current);
    walletRef.current = null;
    accountRef.current = null;
    setAddress(null);
    setBalanceRaw(null);
  }, []);

  const unlockWallet = useCallback(
    async (seedPhrase: string) => {
      disposeWallet();

      const wallet = createMonadWallet(seedPhrase);
      const account = await getMonadAccount(wallet);
      const nextAddress = account.address;
      const nextBalance = await account.getBalance();

      walletRef.current = wallet;
      accountRef.current = account;
      setAddress(nextAddress);
      setBalanceRaw(nextBalance);
      saveSeedPhrase(seedPhrase);
    },
    [disposeWallet],
  );

  const refreshBalance = useCallback(async () => {
    if (!accountRef.current) {
      return;
    }

    setIsRefreshing(true);

    try {
      const nextBalance = await accountRef.current.getBalance();
      setBalanceRaw(nextBalance);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const storedSeed = loadStoredSeedPhrase();

    if (!storedSeed || !isValidSeedPhrase(storedSeed)) {
      setIsReady(true);
      return;
    }

    unlockWallet(storedSeed)
      .catch(() => {
        clearStoredSeedPhrase();
      })
      .finally(() => {
        setIsReady(true);
      });
  }, [unlockWallet]);

  useEffect(() => {
    return () => {
      disposeMonadWallet(walletRef.current);
    };
  }, []);

  const createWallet = useCallback(async () => {
    const seedPhrase = generateSeedPhrase();
    await unlockWallet(seedPhrase);
    return seedPhrase;
  }, [unlockWallet]);

  const importWallet = useCallback(
    async (seedPhrase: string) => {
      const normalized = seedPhrase.trim().replace(/\s+/g, " ");

      if (!isValidSeedPhrase(normalized)) {
        throw new Error("Invalid recovery phrase. Check the words and try again.");
      }

      await unlockWallet(normalized);
    },
    [unlockWallet],
  );

  const lockWallet = useCallback(() => {
    clearStoredSeedPhrase();
    disposeWallet();
  }, [disposeWallet]);

  const sendMon = useCallback(
    async (to: string, amount: string) => {
      if (!accountRef.current) {
        throw new Error("Unlock your wallet before sending.");
      }

      const value = parseMon(amount);
      const result = await accountRef.current.sendTransaction({ to, value });
      await refreshBalance();
      return result.hash;
    },
    [refreshBalance],
  );

  const value = useMemo<WalletContextValue>(
    () => ({
      isReady,
      isUnlocked: Boolean(address),
      address,
      balance: balanceRaw === null ? "0" : formatMon(balanceRaw),
      balanceRaw,
      isRefreshing,
      refreshBalance,
      createWallet,
      importWallet,
      lockWallet,
      sendMon,
    }),
    [
      address,
      balanceRaw,
      createWallet,
      importWallet,
      isReady,
      isRefreshing,
      lockWallet,
      refreshBalance,
      sendMon,
    ],
  );

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);

  if (!context) {
    throw new Error("useWallet must be used within WalletProvider");
  }

  return context;
}
