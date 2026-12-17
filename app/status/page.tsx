import type { Metadata } from "next";
import { connection } from "next/server";
import Nav from "../components/Nav";
import { api } from "../lib/api";
import { shortHash } from "../lib/format";
import type { HealthResponse } from "../lib/types";

export const metadata: Metadata = {
  title: "Status | Inowo",
  description: "Live health of the Inowo API and its Soroban RPC connection.",
};

function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86_400);
  const hours = Math.floor((seconds % 86_400) / 3_600);
  const minutes = Math.floor((seconds % 3_600) / 60);
  const secs = seconds % 60;
  return [days && `${days}d`, hours && `${hours}h`, minutes && `${minutes}m`]
    .filter(Boolean)
    .concat(`${secs}s`)
    .join(" ");
}

function cacheHitRate(cache: HealthResponse["rpcCache"]): string {
  const total = cache.hits + cache.misses;
  return total === 0 ? "—" : `${Math.round((cache.hits / total) * 100)}%`;
}

export default async function StatusPage() {
  await connection();
  const health = await api.health().catch<HealthResponse | null>(() => null);

  const operational = health?.status === "ok";

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Nav />

      <div className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-3xl sm:text-4xl font-bold mb-2">Status</h1>
        <p className="text-slate-400 mb-10">
          Live health reported by the read API that serves this site.
        </p>

        <div className="bg-slate-900 border border-white/10 rounded-xl p-6 mb-8">
          <div className="flex items-center gap-3 mb-2">
            <span
              aria-hidden="true"
              className={`h-3 w-3 rounded-full ${
                operational ? "bg-emerald-500" : "bg-red-500"
              }`}
            />
            <span className="text-lg font-semibold">
              {operational ? "Operational" : "Unavailable"}
            </span>
          </div>
          <p className="text-sm text-slate-500">
            {operational
              ? "The API is responding normally."
              : "Could not reach the API's /health endpoint."}
          </p>
        </div>

        {health && (
          <>
            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">Uptime &amp; version</h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Stat label="Uptime" value={formatUptime(health.uptimeSeconds)} />
                <Stat label="API version" value={health.version} />
                <Stat label="Network" value={health.network} />
                <Stat label="Contract" value={shortHash(health.contractId)} />
              </dl>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4">RPC cache</h2>
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Stat label="Hits" value={String(health.rpcCache.hits)} />
                <Stat label="Misses" value={String(health.rpcCache.misses)} />
                <Stat label="Hit rate" value={cacheHitRate(health.rpcCache)} />
                <Stat label="Entries" value={String(health.rpcCache.size)} />
              </dl>
              <p className="text-xs text-slate-600 mt-4">
                Cache TTL: {health.rpcCache.ttlMs} ms
              </p>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-slate-900 border border-white/10 rounded-xl p-4 min-w-0">
      <dt className="text-xs text-slate-500 mb-1">{label}</dt>
      <dd className="text-sm font-mono break-all">{value}</dd>
    </div>
  );
}
