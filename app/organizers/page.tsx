import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import Nav from "../components/Nav";
import Breadcrumbs from "../components/Breadcrumbs";
import { api } from "../lib/api";
import { shortAddress } from "../lib/format";
import { summarizeOrganizers } from "../lib/organizers";

export const metadata: Metadata = {
  title: "Organizers | Inowo",
};

export default async function OrganizersPage() {
  await connection();
  // TODO: switch to a dedicated inowo-api endpoint (distinct organizers from the
  // indexer's event_created table) once one exists; until then derive from events.
  const organizers = summarizeOrganizers(await api.events());

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Nav />

      <div className="max-w-5xl mx-auto px-6 py-16">
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Organizers" }]}
        />

        <header className="mb-10">
          <h1 className="text-4xl font-bold mb-3">Organizers</h1>
          <p className="text-slate-400">
            Every address that has created an event on Inowo.
          </p>
        </header>

        {organizers.length === 0 ? (
          <div className="border border-dashed border-white/10 rounded-xl p-12 text-center">
            <p className="text-slate-300 font-medium mb-2">No organizers yet</p>
            <p className="text-slate-500 text-sm">
              Organizers appear here once they create an event.
            </p>
          </div>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {organizers.map((o) => (
              <li key={o.address}>
                <Link
                  href={`/organizers/${o.address}`}
                  className="block bg-slate-900 border border-white/10 hover:border-violet-500/50 rounded-xl p-4 transition-colors"
                >
                  <p className="font-mono text-sm break-all">{shortAddress(o.address)}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {o.eventCount} {o.eventCount === 1 ? "event" : "events"} created
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
