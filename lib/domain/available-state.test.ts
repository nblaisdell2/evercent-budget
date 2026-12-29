import { describe, expect, it } from "vitest";
import { deriveAvailableState, unfundedFraction } from "./available-state";

describe("deriveAvailableState", () => {
  it("is overspent whenever Available is negative, even with a goal", () => {
    expect(deriveAvailableState({ availableMilliunits: -10, targetMilliunits: 100_000 })).toEqual({
      kind: "overspent",
    });
    expect(deriveAvailableState({ availableMilliunits: -5_000, targetMilliunits: null })).toEqual({
      kind: "overspent",
    });
  });

  it("is zero when nothing is available", () => {
    expect(deriveAvailableState({ availableMilliunits: 0, targetMilliunits: 120_000 })).toEqual({
      kind: "zero",
    });
  });

  it("is funded when there is no goal", () => {
    expect(deriveAvailableState({ availableMilliunits: 5_000, targetMilliunits: null })).toEqual({
      kind: "funded",
    });
    expect(deriveAvailableState({ availableMilliunits: 5_000, targetMilliunits: 0 })).toEqual({
      kind: "funded",
    });
  });

  it("is funded when the goal is met or beaten", () => {
    expect(
      deriveAvailableState({ availableMilliunits: 1_500_000, targetMilliunits: 1_500_000 }),
    ).toEqual({
      kind: "funded",
    });
    expect(
      deriveAvailableState({ availableMilliunits: 1_600_000, targetMilliunits: 1_500_000 }),
    ).toEqual({
      kind: "funded",
    });
  });

  it("is partial, with the funded share, when the goal isn't met yet", () => {
    expect(
      deriveAvailableState({ availableMilliunits: 420_000, targetMilliunits: 550_000 }),
    ).toEqual({
      kind: "partial",
      fundedRatio: 420_000 / 550_000,
    });
  });
});

describe("unfundedFraction", () => {
  it("is the unfunded share of a partial pill", () => {
    expect(unfundedFraction({ kind: "partial", fundedRatio: 0.75 })).toBeCloseTo(0.25);
  });

  it("is 0 for every other state", () => {
    expect(unfundedFraction({ kind: "funded" })).toBe(0);
    expect(unfundedFraction({ kind: "zero" })).toBe(0);
    expect(unfundedFraction({ kind: "overspent" })).toBe(0);
  });
});
