import { Networks } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { distinctSponsors, isMainnet, networkLabel } from "./contract";

describe("networkLabel / isMainnet", () => {
  it.each([
    [Networks.TESTNET, "Testnet", false],
    [Networks.PUBLIC, "Mainnet", true],
    [Networks.FUTURENET, "Futurenet", false],
    ["Standalone Network ; February 2017", "Custom network", false],
  ])("labels %s as %s", (passphrase, label, mainnet) => {
    expect(networkLabel(passphrase)).toBe(label);
    expect(isMainnet(passphrase)).toBe(mainnet);
  });

  it("defaults to the configured network, which is testnet unless the env var says otherwise", () => {
    expect(networkLabel()).toBe("Testnet");
    expect(isMainnet()).toBe(false);
  });
});

describe("distinctSponsors", () => {
  it("lists each sponsor once, in order of first contribution", () => {
    const sponsorships = ["GB", "GA", "GB", "GC", "GA"].map((sponsor) => ({ sponsor }));
    expect(distinctSponsors(sponsorships)).toEqual(["GB", "GA", "GC"]);
  });

  it("returns an empty list when there are no sponsorships", () => {
    expect(distinctSponsors([])).toEqual([]);
  });
});
