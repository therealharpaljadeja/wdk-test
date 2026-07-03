import { formatUnits, parseUnits } from "ethers";

import { MONAD_MAINNET } from "@/lib/monad";

export function formatMon(value: bigint) {
  const formatted = formatUnits(value, MONAD_MAINNET.decimals);
  const [whole, fraction = ""] = formatted.split(".");

  if (!fraction) {
    return whole;
  }

  return `${whole}.${fraction.slice(0, 6).replace(/0+$/, "") || "0"}`;
}

export function parseMon(value: string) {
  return parseUnits(value.trim(), MONAD_MAINNET.decimals);
}

export function truncateAddress(address: string, chars = 4) {
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}
