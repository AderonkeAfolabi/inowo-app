import type { InowoEvent } from "./types";

export interface OrganizerSummary {
  address: string;
  eventCount: number;
}

/**
 * Distinct organizer addresses across `events`, most prolific first (ties
 * broken by address so the order is stable). The contract has no global
 * organizer registry, so this is derived from the events list.
 */
export function summarizeOrganizers(events: InowoEvent[]): OrganizerSummary[] {
  const counts = new Map<string, number>();
  for (const e of events) counts.set(e.organizer, (counts.get(e.organizer) ?? 0) + 1);
  return [...counts]
    .map(([address, eventCount]) => ({ address, eventCount }))
    .sort((a, b) => b.eventCount - a.eventCount || a.address.localeCompare(b.address));
}
