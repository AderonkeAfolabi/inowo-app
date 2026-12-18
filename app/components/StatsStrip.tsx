"use client";
import { useEffect, useState } from "react";
import { formatUsdc } from "../lib/format";
import type { PlatformStats } from "../lib/types";

export default function StatsStrip({ initialStats }: { initialStats: PlatformStats }) {
  const [stats, setStats] = useState(initialStats);
  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const response = await fetch("/api/stats", { cache: "no-store" });
        if (response.ok) {
          const next = (await response.json()) as PlatformStats;
          if (active) setStats(next);
        }
      } catch {
        // Keep the last successful snapshot when the API is unavailable.
      }
    };
    const timer = window.setInterval(refresh, 60_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);
  if (stats.total_events === 0) return null;
  const stat = (label: string, value: string) => (
    <span>
      <span className="font-mono font-semibold text-white">{value}</span>{" "}
      <span className="text-slate-500">{label}</span>
    </span>
  );
  return (
    <div
      className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 mb-10 text-sm"
      aria-live="polite"
    >
      {stat("events", String(stats.total_events))}
      {stat("raised", formatUsdc(BigInt(stats.total_sponsored) + BigInt(stats.total_ticket_sales)))}
      {stat("released", formatUsdc(stats.total_released))}
    </div>
  );
}
