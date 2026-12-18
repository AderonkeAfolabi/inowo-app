import { describe, expect, it } from "vitest";
import { formatDate, formatDateTimeFromUnix, formatRelativeTime } from "./format";
describe("date formatters", () => {
  it("preserves date-only formatting", () => expect(formatDate(0)).toBe("Jan 1, 1970"));
  it("includes date and time for Unix seconds", () => {
    expect(formatDateTimeFromUnix(0)).toContain("Jan 1, 1970");
    expect(formatDateTimeFromUnix(0)).toMatch(/12:00\s*AM/);
  });
  it.each([
    ["2024-01-01T11:59:00.000Z", "1 minute ago"],
    ["2024-01-01T10:00:00.000Z", "2 hours ago"],
    ["2023-12-29T12:00:00.000Z", "3 days ago"],
  ])("formats relative time", (date, expected) =>
    expect(formatRelativeTime(date, Date.parse("2024-01-01T12:00:00.000Z"))).toBe(expected)
  );
  it("supports future dates and invalid input", () => {
    expect(
      formatRelativeTime("2024-01-01T12:01:00.000Z", Date.parse("2024-01-01T12:00:00.000Z"))
    ).toBe("in 1 minute");
    expect(formatRelativeTime("invalid")).toBe("Unknown time");
  });
});
