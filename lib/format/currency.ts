/**
 * Money is whole milliunits everywhere in this app, including the database:
 * $1.00 = 1000, so a cent is 10. Three decimal places fit every currency, in
 * case EverCent ever supports more than US dollars. Format only at the edge.
 */
export type Milliunits = number;

const MILLIUNITS_PER_DOLLAR = 1000;
const MILLIUNITS_PER_CENT = 10;

/** 12_340 -> 12.34. For display only: never store or add up the result. */
export function milliunitsToDollars(amount: Milliunits): number {
  return amount / MILLIUNITS_PER_DOLLAR;
}

/* The locale is pinned explicitly rather than left implicit. Intl's default
   locale resolves differently on the Node server than in the browser, which
   shows up as a hydration mismatch on exactly this kind of currency-heavy UI. */
const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 1000000 -> "$1,000.00";  -10000000 -> "-$10,000.00" */
export function formatMoney(amount: Milliunits): string {
  return currency.format(milliunitsToDollars(amount));
}

/** Absolute value, for ledger rows that carry direction separately. */
export function formatMoneyAbs(amount: Milliunits): string {
  return formatMoney(Math.abs(amount));
}

/**
 * Parse whatever a user typed into an editable money cell, to the nearest cent.
 * Tolerates "$", commas, spaces, and a leading minus ("-12.50", "-$12.50").
 * Returns null when the input isn't a number, including a trailing minus
 * ("12.50-"), so callers can cancel the edit rather than silently writing NaN.
 */
export function parseMoney(input: string): Milliunits | null {
  const cleaned = input.replace(/[$,\s]/g, "").trim();
  if (cleaned === "" || cleaned === "-") return null;
  const value = Number(cleaned);
  if (!Number.isFinite(value)) return null;
  return Math.round(value * 100) * MILLIUNITS_PER_CENT;
}

/** The raw string an editable cell seeds its input with — no "$", no commas,
 *  so the user never has to delete formatting before typing. */
export function toEditableString(amount: Milliunits): string {
  return milliunitsToDollars(amount).toFixed(2);
}
