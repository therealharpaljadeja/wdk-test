const STORAGE_KEY = "monad-wdk-wallet-seed";

export function loadStoredSeedPhrase() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(STORAGE_KEY);
}

export function saveSeedPhrase(seedPhrase: string) {
  window.localStorage.setItem(STORAGE_KEY, seedPhrase.trim());
}

export function clearStoredSeedPhrase() {
  window.localStorage.removeItem(STORAGE_KEY);
}
