import { describe, expect, it } from "vitest";
import {
  formatMoney,
  formatMoneyAbs,
  milliunitsToDollars,
  parseMoney,
  toEditableString,
} from "./currency";

describe("milliunitsToDollars", () => {
  it("turns 1000 into one dollar", () => {
    expect(milliunitsToDollars(1_000)).toBe(1);
    expect(milliunitsToDollars(-12_340)).toBe(-12.34);
  });
});

describe("formatMoney", () => {
  it("formats milliunits as US dollars", () => {
    expect(formatMoney(1_000_000)).toBe("$1,000.00");
    expect(formatMoney(50)).toBe("$0.05");
    expect(formatMoney(0)).toBe("$0.00");
  });

  it("puts the minus sign before the dollar sign", () => {
    expect(formatMoney(-10_000_000)).toBe("-$10,000.00");
  });
});

describe("formatMoneyAbs", () => {
  it("drops the sign, for rows that show direction separately", () => {
    expect(formatMoneyAbs(-25_500)).toBe("$25.50");
    expect(formatMoneyAbs(25_500)).toBe("$25.50");
  });
});

describe("parseMoney", () => {
  it("reads plain numbers as dollars", () => {
    expect(parseMoney("10")).toBe(10_000);
    expect(parseMoney("12.5")).toBe(12_500);
    expect(parseMoney("1234.56")).toBe(1_234_560);
  });

  it("tolerates a dollar sign, commas and spaces", () => {
    expect(parseMoney("$1,000.00")).toBe(1_000_000);
    expect(parseMoney("  42  ")).toBe(42_000);
  });

  it("reads a leading minus as a negative amount", () => {
    expect(parseMoney("-3.10")).toBe(-3_100);
    expect(parseMoney("-$3.10")).toBe(-3_100);
  });

  it("rounds to the nearest cent", () => {
    expect(parseMoney("0.999")).toBe(1_000);
  });

  it("returns null for input that isn't a number, so the edit is cancelled", () => {
    expect(parseMoney("")).toBeNull();
    expect(parseMoney("   ")).toBeNull();
    expect(parseMoney("-")).toBeNull();
    expect(parseMoney("abc")).toBeNull();
    expect(parseMoney("12.3.4")).toBeNull();
    expect(parseMoney("12.50-")).toBeNull();
  });
});

describe("toEditableString", () => {
  it("seeds the input with a bare number: no $, no commas", () => {
    expect(toEditableString(1_234_560)).toBe("1234.56");
    expect(toEditableString(1_000_000)).toBe("1000.00");
    expect(toEditableString(-50)).toBe("-0.05");
  });

  it("round-trips through parseMoney", () => {
    for (const amount of [0, 10, 990, 1_000_000, -2_500_750]) {
      expect(parseMoney(toEditableString(amount))).toBe(amount);
    }
  });
});
