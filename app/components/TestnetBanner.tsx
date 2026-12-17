"use client";

import { useEffect, useState } from "react";

const DISMISSED_KEY = "inowo-testnet-banner-dismissed";

export default function TestnetBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(sessionStorage.getItem(DISMISSED_KEY) !== "true");
  }, []);

  if (!visible) return null;

  return (
    <div className="border-b border-amber-400/30 bg-amber-400/10 px-4 py-2 text-center text-sm text-amber-100">
      <span>Testnet deployment — no real funds are involved.</span>{" "}
      <button
        type="button"
        onClick={() => {
          sessionStorage.setItem(DISMISSED_KEY, "true");
          setVisible(false);
        }}
        className="ml-2 underline underline-offset-2 hover:text-white"
      >
        Dismiss for this session
      </button>
    </div>
  );
}
