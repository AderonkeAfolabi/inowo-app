// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AddTierForm } from "./OrganizerPanel";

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

describe("AddTierForm", () => {
  it.each(["0", "-5"])("rejects a %s price before calling onSubmit", (price) => {
    const { onSubmit, button } = fillForm(price);
    expect(button.disabled).toBe(true);
    fireEvent.submit(button.closest("form") as HTMLFormElement);
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
