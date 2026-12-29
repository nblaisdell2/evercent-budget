/**
 * What every new budget starts with. Each budget gets its own copies, which
 * the person can then rename, reorder or add to.
 */

/** The groups shown on the budget page, in order. */
export const DEFAULT_CATEGORY_GROUPS = [
  /* Holds one payment category per credit card, so the app finds it by its
     system type rather than by name. */
  { name: "Credit Cards", systemType: "credit_card_payments" },
  { name: "Fixed Expenses", systemType: null },
  { name: "Variable Expenses", systemType: null },
  { name: "Savings", systemType: null },
] as const;

/** Never shown as a group: it only holds the category that income lands in. */
export const INTERNAL_GROUP_NAME = "Internal";
export const READY_TO_ASSIGN_NAME = "Inflow: Ready to Assign";

/** The payees EverCent itself uses when it records a balance. */
export const SYSTEM_PAYEES = [
  { name: "Starting Balance", systemType: "starting_balance" },
  { name: "Reconciliation Balance Adjustment", systemType: "reconciliation_adjustment" },
  { name: "Manual Balance Adjustment", systemType: "manual_balance_adjustment" },
] as const;
