import type { FeedItem } from "../lib/types";

export interface FeedDay {
  label: string;
  items: FeedItem[];
}

const DAY_MS = 86_400_000;

/** UTC calendar day ("YYYY-MM-DD"), matching formatDateTime's UTC display. */
const utcDay = (date: Date) => date.toISOString().slice(0, 10);

/** Buckets an already newest-first feed into consecutive UTC days. */
export function groupFeedByDay(items: FeedItem[], now: Date): FeedDay[] {
  const today = utcDay(now);
  const yesterday = utcDay(new Date(now.getTime() - DAY_MS));
  const groups: (FeedDay & { day: string })[] = [];

  for (const item of items) {
    const date = new Date(item.timestamp);
    const day = utcDay(date);
    const last = groups[groups.length - 1];
    if (last?.day === day) {
      last.items.push(item);
      continue;
    }
    const label =
      day === today
        ? "Today"
        : day === yesterday
          ? "Yesterday"
          : date.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
              timeZone: "UTC",
            });
    groups.push({ day, label, items: [item] });
  }

  return groups.map(({ label, items }) => ({ label, items }));
}
