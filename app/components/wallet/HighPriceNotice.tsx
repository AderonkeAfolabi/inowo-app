"use client";

import { HIGH_PRICE_THRESHOLD_USDC } from "../../lib/pricing";

/**
 * Non-blocking "are you sure?" shown when a tier price looks like a typo.
 * `names` lists the offending tiers, e.g. ["VIP"]; empty for a single price.
 */
export default function HighPriceNotice({
  names,
  onConfirm,
  onEdit,
}: {
  names?: string[];
  onConfirm: () => void;
  onEdit: () => void;
}) {
  const subject = names && names.length > 0 ? names.join(", ") : "This price";
  return (
    <div
      role="alert"
      className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm space-y-2"
    >
      <p className="text-amber-200">
        {subject} is above {HIGH_PRICE_THRESHOLD_USDC.toLocaleString("en-US")}{" "}
        USDC. Check the decimal point (5000 vs 50.00) — is this intentional?
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onConfirm}
          className="rounded-md bg-amber-500 px-3 py-1 text-xs font-medium text-slate-950 hover:bg-amber-400"
        >
          Yes, it&apos;s intentional
        </button>
        <button
          type="button"
          onClick={onEdit}
          className="rounded-md border border-white/20 px-3 py-1 text-xs hover:border-white/40"
        >
          Edit price
        </button>
      </div>
    </div>
  );
}
