"use client";

import { useEffect, useState } from "react";
import { inowo } from "../../lib/contract";

/**
 * The connected wallet's USDC balance in stroops, or null while it is unknown
 * (no wallet, still loading, or the read failed). Callers treat null as "don't
 * block": the contract still rejects an unaffordable transfer. Re-reads when
 * `refreshKey` changes, e.g. after a transaction.
 */
export function useUsdcBalance(address: string | null, refreshKey?: unknown): bigint | null {
  const [read, setRead] = useState<{ address: string; stroops: bigint } | null>(null);

  useEffect(() => {
    if (!address) return;
    let cancelled = false;
    inowo
      .walletBalance(address)
      .then((stroops) => !cancelled && setRead({ address, stroops }))
      .catch(() => !cancelled && setRead(null));
    return () => {
      cancelled = true;
    };
  }, [address, refreshKey]);

  return read && read.address === address ? read.stroops : null;
}
