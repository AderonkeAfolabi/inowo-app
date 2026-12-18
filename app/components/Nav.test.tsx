// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Nav from "./Nav";

vi.mock("./wallet/ConnectButton", () => ({ default: () => null }));

afterEach(cleanup);

describe("Nav", () => {
  it("shows which network the app is configured for", () => {
    render(<Nav />);
    expect(screen.getByLabelText("Network: Testnet").textContent).toBe("Testnet");
  });
});
