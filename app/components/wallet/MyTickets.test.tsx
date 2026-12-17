// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { EventTicket } from "../../lib/types";
import { StatusPill, TransferForm } from "./MyTickets";

afterEach(cleanup);

const OWNER = "GC7ULAOVNNIP5VP5LRMXXOOIP34IK2I7JN55Z6KVCQYWQ753ZKJRQDWE";
const RECIPIENT = "GD3SEIZSVZ5BDIRQEVYBZXT62CTADHCWRWKPIWE5I2U6VH44UDNOVOZM";

function makeTicket(overrides: Partial<EventTicket> = {}): EventTicket {
  return {
    id: 1,
    event_id: 1,
    tier_index: 0,
    owner: OWNER,
    redeemed: false,
    price_paid: "10000000",
    refunded: false,
    ...overrides,
  };
}

describe("StatusPill", () => {
  it("shows Refunded instead of Refund available for a refunded ticket on a cancelled event", () => {
    render(<StatusPill ticket={makeTicket({ refunded: true })} eventStatus="Cancelled" />);
    expect(screen.getByText("Refunded")).toBeTruthy();
    expect(screen.queryByText("Refund available")).toBeNull();
  });
});

describe("TransferForm", () => {
  it("keeps submit disabled for an invalid recipient and enables it for a valid one", () => {
    const onSubmit = vi.fn();
    render(
      <TransferForm
        busy={false}
        currentAddress={OWNER}
        onCancel={vi.fn()}
        onSubmit={onSubmit}
      />
    );
    const input = screen.getByPlaceholderText(/Recipient address/i);
    const submit = screen.getByRole("button", { name: "Review transfer" }) as HTMLButtonElement;
    const form = submit.closest("form") as HTMLFormElement;

    expect(submit.disabled).toBe(true);
    fireEvent.change(input, { target: { value: "not-a-stellar-address" } });
    expect(submit.disabled).toBe(true);
    fireEvent.submit(form);
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: RECIPIENT } });
    expect(submit.disabled).toBe(false);
    fireEvent.click(submit);
    expect(screen.getByRole("button", { name: "Confirm transfer" })).toBeTruthy();
  });
});
