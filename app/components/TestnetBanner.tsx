"use client";

import { useSyncExternalStore } from "react";

const DISMISSED_KEY = "inowo-testnet-banner-dismissed";

const listeners = new Set<() => void>();
let cachedDismissed: boolean | undefined;

function isDismissed(): boolean {
  if (cachedDismissed === undefined) {
    try {
      cachedDismissed = sessionStorage.getItem(DISMISSED_KEY) === "true";
    } catch {
      cachedDismissed = false;
    }
  }
  return cachedDismissed;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return !isDismissed();
}

function getServerSnapshot() {
  return false;
}

function dismiss() {
  try {
    sessionStorage.setItem(DISMISSED_KEY, "true");
  } catch {
    // Session storage may be unavailable; still dismiss for this view.
  }
  cachedDismissed = true;
  listeners.forEach((listener) => listener());
}

export default function TestnetBanner() {
  const visible = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (!visible) return null;

  return (
    <div className="border-b border-amber-400/30 bg-amber-400/10 px-4 py-2 text-center text-sm text-amber-100">
      <span>Testnet deployment — no real funds are involved.</span>{" "}
      <button
        type="button"
        onClick={dismiss}
        className="ml-2 underline underline-offset-2 hover:text-white"
      >
        Dismiss for this session
      </button>
    </div>
  );
}
