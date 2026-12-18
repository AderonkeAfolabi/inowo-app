// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import OrganizerPanel, { AddTierForm } from "./OrganizerPanel";

vi.mock("./WalletProvider", () => ({
  useWallet: () => ({ address: "GC7ULAOVNNIP5VP5LRMXXOOIP34IK2I7JN55Z6KVCQYWQ753ZKJRQDWE", sign: vi.fn() }),
}));
vi.mock("./useTransaction", () => ({
  useTransaction: () => ({ busy: false, outcome: null, run: vi.fn(async () => true) }),
  TxOutcome: () => null,
}));

afterEach(cleanup);

function fillForm(price: string) {
  const onSubmit = vi.fn().mockResolvedValue(true);
  render(<AddTierForm busy={false} onSubmit={onSubmit} />);
  fireEvent.change(screen.getByLabelText("Tier name"), { target: { value: "Student" } });
  fireEvent.change(screen.getByLabelText("Price (USDC)"), { target: { value: price } });
  fireEvent.change(screen.getByLabelText("Supply cap"), { target: { value: "50" } });
  const button = screen.getByRole("button", { name: "Add tier" }) as HTMLButtonElement;
  return { onSubmit, button };
}

const ORGANIZER = "GC7ULAOVNNIP5VP5LRMXXOOIP34IK2I7JN55Z6KVCQYWQ753ZKJRQDWE";

function renderPanel(budgetLines: { id: number; recipient: string; amount: string; purpose: string; released: string }[] = []) {
  return render(
    <OrganizerPanel
      eventId={1}
      status="Active"
      organizer={ORGANIZER}
      balance="0"
      fundingGoal="20000000"
      name="Community event"
      description="Description"
      venue="Venue"
      tiers={[]}
      payouts={[]}
      budgetLines={budgetLines}
    />
  );
}

describe("AddTierForm", () => {
  it.each(["0", "-5"])("rejects a %s price before calling onSubmit", (price) => {
    const { onSubmit, button } = fillForm(price);
    expect(button.disabled).toBe(true);
    fireEvent.submit(button.closest("form") as HTMLFormElement);
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("OrganizerPanel", () => {
  it("closes the end confirmation on Escape", () => {
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "End event" }));
    expect(screen.getByRole("alertdialog")).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("warns when a budget line uses all remaining headroom without blocking submission", () => {
    renderPanel([
      { id: 1, recipient: ORGANIZER, amount: "10000000", purpose: "Venue", released: "0" },
    ]);
    fireEvent.change(screen.getByLabelText("Recipient address"), { target: { value: ORGANIZER } });
    fireEvent.change(screen.getByLabelText("Amount (USDC)"), { target: { value: "10" } });
    fireEvent.change(screen.getByLabelText("What is this for?"), { target: { value: "Sound" } });

    expect(screen.getByText("This uses all remaining funding-goal headroom.")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Add budget line" }) as HTMLButtonElement).disabled).toBe(false);

    fireEvent.change(screen.getByLabelText("Amount (USDC)"), { target: { value: "9" } });
    expect(screen.queryByText("This uses all remaining funding-goal headroom.")).toBeNull();
  });

  it("marks fully released budget lines", () => {
    renderPanel([
      { id: 1, recipient: ORGANIZER, amount: "10000000", purpose: "Venue", released: "10000000" },
      { id: 2, recipient: ORGANIZER, amount: "5000000", purpose: "Sound", released: "0" },
    ]);

    expect(screen.getAllByLabelText("Fully released")).toHaveLength(1);
  });
});
