// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import EventActions from "./EventActions";

const { walletBalance } = vi.hoisted(() => ({ walletBalance: vi.fn() }));

vi.mock("./WalletProvider", () => ({
  useWallet: () => ({ address: "GABC", sign: vi.fn() }),
}));
vi.mock("./useTransaction", () => ({
  useTransaction: () => ({ busy: false, outcome: null, run: vi.fn() }),
  TxOutcome: () => null,
}));
vi.mock("./ConnectButton", () => ({ default: () => null }));
vi.mock("../../lib/contract", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../lib/contract")>()),
  inowo: { walletBalance },
}));

afterEach(() => {
  cleanup();
  walletBalance.mockReset();
});

const USDC = (n: number) => BigInt(n) * BigInt(10_000_000);

async function renderActions(balance: bigint | Error) {
  walletBalance.mockImplementation(() =>
    balance instanceof Error ? Promise.reject(balance) : Promise.resolve(balance)
  );
  render(
    <EventActions
      eventId={1}
      status="Active"
      tiers={[{ name: "General", price: String(USDC(5)), supply_cap: 10, tickets_sold: 0 }]}
      fundingDeadline={null}
      fundingGoal={String(USDC(100))}
      balance="0"
    />
  );
  // Let the balance read settle.
  await act(async () => {});
}

const sponsorButton = () => screen.getByRole("button", { name: "Sponsor" }) as HTMLButtonElement;
const enterAmount = (value: string) =>
  fireEvent.change(screen.getByLabelText("Sponsor amount (USDC)"), { target: { value } });

describe("SponsorForm wallet balance", () => {
  it("disables Sponsor with a message when the amount exceeds the wallet's USDC", async () => {
    await renderActions(USDC(5));
    enterAmount("6");
    expect(sponsorButton().disabled).toBe(true);
    expect(screen.getByText(/wallet holds 5 USDC/i)).toBeTruthy();
  });

  it("allows an amount equal to the wallet balance", async () => {
    await renderActions(USDC(5));
    enterAmount("5");
    expect(sponsorButton().disabled).toBe(false);
  });

  it("does not block when the balance could not be read", async () => {
    await renderActions(new Error("rpc down"));
    enterAmount("50");
    expect(sponsorButton().disabled).toBe(false);
  });
});

describe("BuyTicketForm wallet balance", () => {
  it("disables Buy ticket when the tier costs more than the wallet holds", async () => {
    await renderActions(USDC(2));
    const button = screen.getByRole("button", { name: "Insufficient USDC balance" });
    expect((button as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText(/ticket costs 5 USDC/i)).toBeTruthy();
  });

  it("enables Buy ticket when the wallet covers the price", async () => {
    await renderActions(USDC(5));
    expect((screen.getByRole("button", { name: "Buy ticket" }) as HTMLButtonElement).disabled).toBe(
      false
    );
  });
});
