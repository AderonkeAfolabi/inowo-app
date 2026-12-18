"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "inowo-analytics-consent";

type Choice = "accepted" | "declined";

const listeners = new Set<() => void>();
let cachedChoice: Choice | null | undefined;

function readChoice(): Choice | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "accepted" || stored === "declined" ? stored : null;
  } catch {
    return null;
  }
}

function getChoice(): Choice | null {
  if (cachedChoice === undefined) cachedChoice = readChoice();
  return cachedChoice;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return getChoice() === null;
}

function getServerSnapshot() {
  return false;
}

export default function ConsentBanner() {
  const visible = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function record(choice: Choice) {
    try {
      window.localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      // Storage may be unavailable; the banner is still dismissed for this view.
    }
    cachedChoice = choice;
    listeners.forEach((listener) => listener());
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Analytics consent"
      className="fixed bottom-0 inset-x-0 z-50 border-t border-white/10 bg-slate-900/95 px-6 py-4 backdrop-blur"
    >
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <p className="text-sm text-slate-300">
          We may add privacy-friendly analytics later. Choose whether to allow it — nothing is
          tracked yet.
        </p>
        <div className="flex shrink-0 gap-3">
          <button
            type="button"
            onClick={() => record("declined")}
            className="border border-white/20 text-slate-200 text-sm font-medium px-4 py-2 rounded-lg hover:border-white/40 transition-colors"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => record("accepted")}
            className="bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
