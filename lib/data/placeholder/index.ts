import type {
  Account,
  BudgetPageData,
  CalendarDay,
  CalendarMonth,
  Debt,
  FutureAllocation,
  Transaction,
} from "@/lib/domain/types";
import { budgetGroups } from "./budget-groups";

/*
 * Every display string here is precomputed rather than derived at render time.
 * That is not laziness — `new Date()` and implicit-locale `Intl` calls resolve
 * differently on the Node server than in the browser, and this screen is dense
 * enough in dates and currency that the resulting hydration mismatches would be
 * tedious to chase. When real logic replaces this module, the formatting moves
 * into the data layer where it belongs and no component changes.
 */

const accounts: Account[] = [
  { id: "acct-checking", name: "Checking", balanceMilliunits: 3_842_100 },
  { id: "acct-savings", name: "Savings", balanceMilliunits: 12_400_000 },
];

const debts: Debt[] = [
  { id: "debt-school-loan", name: "School Loan", balanceMilliunits: 18_425_000 },
];

const activity: Transaction[] = [
  {
    id: "txn-1",
    dayLabel: "24th",
    payee: "Domino's",
    amountMilliunits: 35_240,
    direction: "outflow",
  },
  {
    id: "txn-2",
    dayLabel: "24th",
    payee: "Walmart",
    amountMilliunits: 128_470,
    direction: "outflow",
  },
  {
    id: "txn-3",
    dayLabel: "23rd",
    payee: "Taxes",
    amountMilliunits: 412_000,
    direction: "outflow",
  },
  {
    id: "txn-4",
    dayLabel: "23rd",
    payee: "Paycheck",
    amountMilliunits: 498_500,
    direction: "inflow",
  },
  { id: "txn-5", dayLabel: "19th", payee: "Shell", amountMilliunits: 56_120, direction: "outflow" },
  {
    id: "txn-6",
    dayLabel: "18th",
    payee: "Trader Joe's",
    amountMilliunits: 87_340,
    direction: "outflow",
  },
  {
    id: "txn-7",
    dayLabel: "14th",
    payee: "Spotify",
    amountMilliunits: 11_990,
    direction: "outflow",
  },
  {
    id: "txn-8",
    dayLabel: "14th",
    payee: "Rent",
    amountMilliunits: 1_500_000,
    direction: "outflow",
  },
  {
    id: "txn-9",
    dayLabel: "9th",
    payee: "Paycheck",
    amountMilliunits: 498_500,
    direction: "inflow",
  },
  {
    id: "txn-10",
    dayLabel: "7th",
    payee: "Costco",
    amountMilliunits: 214_080,
    direction: "outflow",
  },
  {
    id: "txn-11",
    dayLabel: "4th",
    payee: "Comcast",
    amountMilliunits: 85_000,
    direction: "outflow",
  },
  {
    id: "txn-12",
    dayLabel: "2nd",
    payee: "City Electric",
    amountMilliunits: 112_600,
    direction: "outflow",
  },
];

/** February's total budgeted, standing in for every future month's plan. */
const MONTHLY_PLAN_MILLIUNITS = 4_590_000;

const future: FutureAllocation[] = [
  {
    monthKey: "2024-03",
    label: "March",
    budgetedMilliunits: 4_590_000,
    targetMilliunits: MONTHLY_PLAN_MILLIUNITS,
  },
  {
    monthKey: "2024-04",
    label: "April",
    budgetedMilliunits: 3_985_000,
    targetMilliunits: MONTHLY_PLAN_MILLIUNITS,
  },
  {
    monthKey: "2024-05",
    label: "May",
    budgetedMilliunits: 2_685_000,
    targetMilliunits: MONTHLY_PLAN_MILLIUNITS,
  },
  {
    monthKey: "2024-06",
    label: "June",
    budgetedMilliunits: 1_250_000,
    targetMilliunits: MONTHLY_PLAN_MILLIUNITS,
  },
  {
    monthKey: "2024-07",
    label: "July",
    budgetedMilliunits: 420_000,
    targetMilliunits: MONTHLY_PLAN_MILLIUNITS,
  },
];

/**
 * February 2024: a 29-day month whose 1st falls on a Thursday, hence the four
 * leading nulls. Built as a literal so the component performs no date
 * arithmetic at all.
 */
function buildCalendarCells(): (CalendarDay | null)[] {
  const eventsByDay: Record<number, CalendarDay["events"]> = {
    1: [{ id: "ev-1", kind: "payday", label: "Payday", amountMilliunits: null }],
    6: [{ id: "ev-2", kind: "expense", label: "Electric", amountMilliunits: 112_600 }],
    13: [{ id: "ev-3", kind: "expense", label: "Car Payment", amountMilliunits: 250_000 }],
    15: [
      { id: "ev-4", kind: "payday", label: "Payday", amountMilliunits: null },
      { id: "ev-5", kind: "expense", label: "Rent", amountMilliunits: 1_500_000 },
      { id: "ev-6", kind: "expense", label: "Groceries", amountMilliunits: 150_000 },
    ],
    22: [{ id: "ev-7", kind: "expense", label: "Internet", amountMilliunits: 85_000 }],
    29: [{ id: "ev-8", kind: "payday", label: "Payday", amountMilliunits: null }],
  };

  const leadingBlanks: (CalendarDay | null)[] = [null, null, null, null];
  const days: (CalendarDay | null)[] = Array.from({ length: 29 }, (_, i) => {
    const day = i + 1;
    return { day, events: eventsByDay[day] ?? [] };
  });

  return [...leadingBlanks, ...days];
}

const calendar: CalendarMonth = {
  label: "February 2024",
  cells: buildCalendarCells(),
  paycheckIndex: 3,
  paycheckTotal: 26,
  defaultSelectedDay: 15,
};

export const placeholderBudgetPage: BudgetPageData = {
  budget: {
    id: "budget-demo",
    name: "My Budget",
    toBeBudgetedMilliunits: 250_000,
    accountsTotalMilliunits: 16_242_100,
    debtsTotalMilliunits: 18_425_000,
  },
  month: {
    key: "2024-02",
    label: "February 2024",
    shortLabel: "February",
    isCurrentMonth: true,
    isLatestMonth: false,
    hasPrevious: true,
    hasNext: true,
  },
  groups: budgetGroups,
  accounts,
  debts,
  activity,
  future,
  calendar,
};
