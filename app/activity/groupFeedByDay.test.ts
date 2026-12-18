import { describe, expect, it } from "vitest";
import type { FeedItem } from "../lib/types";
import { groupFeedByDay } from "./groupFeedByDay";

const item = (timestamp: string, ledger: number): FeedItem => ({
  type: "sponsored",
  event_id: 1,
  address: "G",
  ledger,
  timestamp,
  tx_hash: `h${ledger}`,
});

const NOW = new Date("2026-12-18T10:00:00Z");

describe("groupFeedByDay", () => {
  it("returns no groups for an empty feed", () => {
    expect(groupFeedByDay([], NOW)).toEqual([]);
  });

  it("labels today, yesterday, then calendar dates, keeping order", () => {
    const feed = [
      item("2026-12-18T09:00:00Z", 6),
      item("2026-12-18T00:00:00Z", 5),
      item("2026-12-17T23:59:59Z", 4),
      item("2026-12-17T01:00:00Z", 3),
      item("2026-12-15T12:00:00Z", 2),
      item("2025-12-18T12:00:00Z", 1),
    ];
    const groups = groupFeedByDay(feed, NOW);
    expect(groups.map((g) => g.label)).toEqual([
      "Today",
      "Yesterday",
      "Dec 15, 2026",
      "Dec 18, 2025",
    ]);
    expect(groups.map((g) => g.items.map((i) => i.ledger))).toEqual([[6, 5], [4, 3], [2], [1]]);
  });

  it("uses UTC days, so just after midnight UTC yesterday rolls over", () => {
    const justAfterMidnight = new Date("2026-12-18T00:00:01Z");
    const groups = groupFeedByDay([item("2026-12-17T23:59:00Z", 1)], justAfterMidnight);
    expect(groups[0].label).toBe("Yesterday");
  });
});
