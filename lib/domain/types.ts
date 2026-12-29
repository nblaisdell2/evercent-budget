import type { Milliunits } from "@/lib/format/currency";

export type { Milliunits };

/** "2022-02" */
export type MonthKey = string;

export interface BudgetSummary {
  id: string;
  name: string;
  /** The zero-based-budgeting figure the whole screen revolves around. */
  toBeBudgetedMilliunits: Milliunits;
  /** Rolled-up balances for the left rail's section headings. */
  accountsTotalMilliunits: Milliunits;
  debtsTotalMilliunits: Milliunits;
}

/**
 * Everything the UI needs to render month context without doing date math.
 * Display strings are precomputed here on purpose — see the note in
 * placeholder/index.ts about why.
 */
export interface MonthContext {
  key: MonthKey;
  /** "February 2022" */
  label: string;
  /** "February" — feeds the "Activity in February" card title */
  shortLabel: string;
  isCurrentMonth: boolean;
  isLatestMonth: boolean;
  hasPrevious: boolean;
  hasNext: boolean;
}

export type GroupKind = "normal" | "hidden";

export interface CategoryGroup {
  id: string;
  name: string;
  /** "hidden" is the trailing Hidden group: no chevron, not collapsible. */
  kind: GroupKind;
  /** Rolled-up totals. Fields, not getters — real logic will compute these
   *  server-side, and components must never sum children themselves. */
  budgetedMilliunits: Milliunits;
  activityMilliunits: Milliunits;
  availableMilliunits: Milliunits;
  categories: Category[];
}

export interface Category {
  id: string;
  groupId: string;
  name: string;
  budgetedMilliunits: Milliunits;
  activityMilliunits: Milliunits;
  availableMilliunits: Milliunits;
  /** The month's funding goal. null means no goal, so never "partial". */
  targetMilliunits: Milliunits | null;
  /** Months fully funded ahead. > 0 renders the blue badge. */
  monthsAheadFunded: number;
}

export interface Account {
  id: string;
  name: string;
  balanceMilliunits: Milliunits;
}

export interface Debt {
  id: string;
  name: string;
  balanceMilliunits: Milliunits;
}

export type TransactionDirection = "outflow" | "inflow";

export interface Transaction {
  id: string;
  /** "24th" — ordinal precomputed by the data layer. */
  dayLabel: string;
  payee: string;
  /** Always positive; `direction` carries the sign. */
  amountMilliunits: Milliunits;
  direction: TransactionDirection;
}

export interface FutureAllocation {
  monthKey: MonthKey;
  /** "March" */
  label: string;
  budgetedMilliunits: Milliunits;
  /** That month's whole plan; the bar shows budgeted as a share of this. */
  targetMilliunits: Milliunits;
}

export type CalendarEventKind = "payday" | "expense";

export interface CalendarEvent {
  id: string;
  kind: CalendarEventKind;
  label: string;
  /** null renders no amount (Payday has none in the design). */
  amountMilliunits: Milliunits | null;
}

export interface CalendarDay {
  day: number;
  events: CalendarEvent[];
}

export interface CalendarMonth {
  /** "February 2024" — the calendar title, and the source of the day detail's month. */
  label: string;
  /**
   * Flat 7-column cell array INCLUDING leading nulls for the blank days before
   * the 1st. The component renders cells.map() into a grid and does zero date
   * arithmetic, so when real logic lands, first-weekday and days-in-month
   * computation moves into the data layer and the grid component never changes.
   */
  cells: (CalendarDay | null)[];
  /** Which paycheck of the year this month's FIRST payday is; later paydays
   *  in the month count up from it. */
  paycheckIndex: number;
  paycheckTotal: number;
  /** Day pre-selected on load, or null to start with the "pick a day" prompt. */
  defaultSelectedDay: number | null;
}

/** The complete payload for one render of the budget page. */
export interface BudgetPageData {
  budget: BudgetSummary;
  month: MonthContext;
  groups: CategoryGroup[];
  accounts: Account[];
  debts: Debt[];
  activity: Transaction[];
  future: FutureAllocation[];
  calendar: CalendarMonth;
}
