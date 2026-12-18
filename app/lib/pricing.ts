/**
 * Typo guard for ticket prices. A price above this many USDC prompts the
 * organizer to confirm it is intentional (it never blocks submission).
 * Override per deployment with NEXT_PUBLIC_HIGH_PRICE_WARNING_USDC.
 */
const DEFAULT_HIGH_PRICE_USDC = 10_000;

function readThreshold(): number {
  const raw = Number(process.env.NEXT_PUBLIC_HIGH_PRICE_WARNING_USDC);
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : DEFAULT_HIGH_PRICE_USDC;
}

export const HIGH_PRICE_THRESHOLD_USDC = readThreshold();

const STROOPS_PER_USDC = BigInt(10_000_000);

/** True when a price in stroops is above the warning threshold. */
export function isHighPrice(stroops: bigint): boolean {
  return stroops > BigInt(HIGH_PRICE_THRESHOLD_USDC) * STROOPS_PER_USDC;
}
