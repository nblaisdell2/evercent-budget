import type { CategoryGroup } from "@/lib/domain/types";

/**
 * Realistic stand-in data shaped to match the Figma mock's row structure:
 * five normal groups holding 4 / 2 / 4 / 2 / 1 categories, plus a trailing
 * Hidden group — 19 rows in total.
 *
 * The mix is tuned so all four AVAILABLE states are visible without the table
 * turning into a wall of amber: 5 funded, 4 partial, 2 zero, 2 overspent. The
 * two partials with a lot of amber are both long-horizon savings goals, where
 * being early in the goal is the honest reading.
 *
 * Group totals are the sums of their children. They are plain fields rather
 * than getters because real logic will compute them server-side — components
 * must never sum children themselves.
 */
export const budgetGroups: CategoryGroup[] = [
  {
    id: "grp-monthly-bills",
    name: "Monthly Bills",
    kind: "normal",
    budgetedMilliunits: 2_255_000,
    activityMilliunits: -2_227_400,
    availableMilliunits: 1_870_800,
    categories: [
      {
        id: "cat-rent",
        groupId: "grp-monthly-bills",
        name: "Rent",
        budgetedMilliunits: 1_500_000,
        activityMilliunits: -1_500_000,
        availableMilliunits: 1_500_000,
        targetMilliunits: 1_500_000,
        // Funded three months ahead — renders the blue badge.
        monthsAheadFunded: 3,
      },
      {
        id: "cat-groceries",
        groupId: "grp-monthly-bills",
        name: "Groceries",
        budgetedMilliunits: 550_000,
        activityMilliunits: -473_200,
        availableMilliunits: 420_000,
        // 420000 / 550000 = 76.4% funded, so 23.6% of the pill renders amber.
        // Figma's partial segment is 23 of 97px (23.7%), so this lands within
        // half a pixel of the design while still reading as real data.
        targetMilliunits: 550_000,
        monthsAheadFunded: 0,
      },
      {
        id: "cat-electric",
        groupId: "grp-monthly-bills",
        name: "Electric",
        budgetedMilliunits: 120_000,
        activityMilliunits: -120_000,
        availableMilliunits: 0,
        targetMilliunits: 120_000,
        monthsAheadFunded: 0,
      },
      {
        id: "cat-internet",
        groupId: "grp-monthly-bills",
        name: "Internet",
        budgetedMilliunits: 85_000,
        activityMilliunits: -134_200,
        availableMilliunits: -49_200,
        targetMilliunits: 85_000,
        monthsAheadFunded: 0,
      },
    ],
  },
  {
    id: "grp-transportation",
    name: "Transportation",
    kind: "normal",
    budgetedMilliunits: 475_000,
    activityMilliunits: -389_100,
    availableMilliunits: 430_000,
    categories: [
      {
        id: "cat-gas",
        groupId: "grp-transportation",
        name: "Gas",
        budgetedMilliunits: 225_000,
        activityMilliunits: -189_100,
        availableMilliunits: 180_000,
        targetMilliunits: 225_000,
        monthsAheadFunded: 0,
      },
      {
        id: "cat-car-payment",
        groupId: "grp-transportation",
        name: "Car Payment",
        budgetedMilliunits: 250_000,
        activityMilliunits: -200_000,
        availableMilliunits: 250_000,
        targetMilliunits: 250_000,
        monthsAheadFunded: 1,
      },
    ],
  },
  {
    id: "grp-everyday",
    name: "Everyday Spending",
    kind: "normal",
    budgetedMilliunits: 610_000,
    activityMilliunits: -547_800,
    availableMilliunits: 367_000,
    categories: [
      {
        id: "cat-dining",
        groupId: "grp-everyday",
        name: "Dining Out",
        budgetedMilliunits: 200_000,
        activityMilliunits: -243_000,
        availableMilliunits: -43_000,
        targetMilliunits: 200_000,
        monthsAheadFunded: 0,
      },
      {
        id: "cat-coffee",
        groupId: "grp-everyday",
        name: "Coffee",
        budgetedMilliunits: 60_000,
        activityMilliunits: -54_800,
        availableMilliunits: 60_000,
        targetMilliunits: 60_000,
        monthsAheadFunded: 0,
      },
      {
        id: "cat-hobbies",
        groupId: "grp-everyday",
        name: "Hobbies",
        budgetedMilliunits: 150_000,
        activityMilliunits: -100_000,
        availableMilliunits: 150_000,
        targetMilliunits: 150_000,
        monthsAheadFunded: 0,
      },
      {
        id: "cat-subscriptions",
        groupId: "grp-everyday",
        name: "Subscriptions",
        budgetedMilliunits: 200_000,
        activityMilliunits: -150_000,
        availableMilliunits: 200_000,
        targetMilliunits: 200_000,
        monthsAheadFunded: 2,
      },
    ],
  },
  {
    id: "grp-savings-goals",
    name: "Savings Goals",
    kind: "normal",
    budgetedMilliunits: 900_000,
    activityMilliunits: 0,
    availableMilliunits: 2_680_000,
    categories: [
      {
        id: "cat-emergency-fund",
        groupId: "grp-savings-goals",
        name: "Emergency Fund",
        budgetedMilliunits: 600_000,
        activityMilliunits: 0,
        availableMilliunits: 2_400_000,
        // 40% of a $6000 goal — a long-horizon target, so a large amber
        // remainder is the honest reading rather than an alarm.
        targetMilliunits: 6_000_000,
        monthsAheadFunded: 0,
      },
      {
        id: "cat-vacation",
        groupId: "grp-savings-goals",
        name: "Vacation",
        budgetedMilliunits: 300_000,
        activityMilliunits: 0,
        availableMilliunits: 280_000,
        targetMilliunits: 1_200_000,
        monthsAheadFunded: 0,
      },
    ],
  },
  {
    id: "grp-debt-payments",
    name: "Debt Payments",
    kind: "normal",
    budgetedMilliunits: 350_000,
    activityMilliunits: -350_000,
    availableMilliunits: 0,
    categories: [
      {
        id: "cat-school-loan",
        groupId: "grp-debt-payments",
        name: "School Loan",
        budgetedMilliunits: 350_000,
        activityMilliunits: -350_000,
        availableMilliunits: 0,
        targetMilliunits: 350_000,
        monthsAheadFunded: 0,
      },
    ],
  },
  {
    id: "grp-hidden",
    name: "Hidden",
    kind: "hidden",
    budgetedMilliunits: 0,
    activityMilliunits: 0,
    availableMilliunits: 41_500,
    categories: [],
  },
];
