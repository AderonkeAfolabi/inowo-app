"use client";

import Link from "next/link";
import { useWallet } from "./WalletProvider";
import { shortAddress } from "../../lib/format";

export default function OrganizerProfileLink() {
  const { address } = useWallet();

  if (!address) return null;

  return (
    <p className="text-sm text-slate-400">
      Organized by{" "}
      <Link
        href={`/organizers/${address}`}
        className="text-violet-400 hover:text-violet-300"
      >
        {shortAddress(address)} — view your profile
      </Link>
    </p>
  );
}
