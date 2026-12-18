import Link from "next/link";
import { isMainnet, networkLabel } from "../lib/contract";
import ConnectButton from "./wallet/ConnectButton";

export default function Nav() {
  return (
    <nav className="border-b border-white/10 px-6 py-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <Link href="/" className="font-bold text-lg tracking-tight">
          Inowo
        </Link>
        <div className="flex items-center gap-6">
          <Link
            href="/events"
            className="text-sm text-slate-400 hover:text-white transition-colors"
          >
            Events
          </Link>
          <Link
            href="/organizers"
            className="text-sm text-slate-400 hover:text-white transition-colors"
          >
            Organizers
          </Link>
          <Link
            href="/dashboard"
            className="text-sm text-slate-400 hover:text-white transition-colors"
          >
            Dashboard
          </Link>
          <Link
            href="/activity"
            className="text-sm text-slate-400 hover:text-white transition-colors"
          >
            Activity
          </Link>
          <Link
            href="/status"
            className="text-sm text-slate-400 hover:text-white transition-colors"
          >
            Status
          </Link>
          <Link
            href="/tickets"
            className="text-sm text-slate-400 hover:text-white transition-colors"
          >
            My Tickets
          </Link>
          <a
            href="https://github.com/inowo-labs/inowo-Contract"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View project on GitHub (opens in new tab)"
            className="text-sm text-slate-400 hover:text-white transition-colors"
          >
            GitHub ↗
          </a>
          <span
            aria-label={`Network: ${networkLabel()}`}
            className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
              isMainnet()
                ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
                : "border-amber-400/30 bg-amber-400/10 text-amber-100"
            }`}
          >
            {networkLabel()}
          </span>
          <ConnectButton />
        </div>
      </div>
    </nav>
  );
}
