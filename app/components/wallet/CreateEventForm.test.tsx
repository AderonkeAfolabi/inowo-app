// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import CreateEventForm from "./CreateEventForm";

const { createEvent } = vi.hoisted(() => ({
  createEvent: vi.fn().mockResolvedValue({ eventId: 7 }),
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("./WalletProvider", () => ({
  useWallet: () => ({ address: "GABC", sign: vi.fn() }),
}));
vi.mock("../../lib/contract", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../lib/contract")>()),
  inowo: { createEvent },
}));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2030, 0, 1, 12, 0, 30)); // 12:00:30 local
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  createEvent.mockClear();
});

function submitWith(date: string, deadline: string) {
  render(<CreateEventForm />);
  const type = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  type("Event name", "Meetup");
  type("Venue", "Lagos");
  type("Date and time", date);
  type("Funding deadline", deadline);
  type("Funding goal (USDC)", "100");
  type("Tier 1 price in USDC", "5");
  type("Tier 1 number of tickets", "10");
  fireEvent.click(screen.getByRole("button", { name: "Create event" }));
}

describe("CreateEventForm date buffer", () => {
  it("rejects an event date seconds in the future before the wallet prompt", () => {
    submitWith("2030-01-01T12:01", "2030-01-01T12:01");
    expect(screen.getByRole("alert").textContent).toMatch(
      /event date must be at least 5 minutes from now/i
    );
    expect(createEvent).not.toHaveBeenCalled();
  });

  it("rejects a funding deadline closer than the buffer", () => {
    submitWith("2030-01-01T13:00", "2030-01-01T12:03");
    expect(screen.getByRole("alert").textContent).toMatch(
      /funding deadline must be at least 5 minutes from now/i
    );
    expect(createEvent).not.toHaveBeenCalled();
  });

  it("accepts dates beyond the buffer", () => {
    submitWith("2030-01-01T13:00", "2030-01-01T12:30");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(createEvent).toHaveBeenCalledOnce();
  });
});
