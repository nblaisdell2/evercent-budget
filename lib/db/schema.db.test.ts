import { sql, type Insertable } from "kysely";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createBudget } from "@/lib/services/budgets";
import { upsertUser } from "@/lib/services/users";
import { db, getPool } from "./index";
import type { Accounts, CategoryTargets } from "./schema";

/**
 * The rules the database itself enforces, whatever the app's code does. Each
 * test gets two fresh budgets belonging to one person.
 */
const CLERK_ID = `test_schema_${process.pid}_${Date.now()}`;
const SYNC = { sync_version: 2 };

const TABLES_IN_A_BUDGET = [
  "budget_members",
  "accounts",
  "category_groups",
  "categories",
  "payees",
  "transactions",
  "transaction_splits",
  "scheduled_transactions",
  "scheduled_transaction_splits",
  "monthly_category_budgets",
  "category_targets",
  "category_plans",
] as const;

async function addAccount(
  budgetId: number,
  name: string,
  values: Partial<Insertable<Accounts>> = {},
) {
  const row = await db
    .insertInto("accounts")
    .values({
      ...SYNC,
      budget_id: budgetId,
      name,
      account_type: "checking",
      is_on_budget: true,
      ...values,
    })
    .returning("id")
    .executeTakeFirstOrThrow();
  return row.id;
}

async function addCategory(budgetId: number, name: string) {
  const group = await db
    .selectFrom("category_groups")
    .select("id")
    .where("budget_id", "=", budgetId)
    .where("name", "=", "Fixed Expenses")
    .executeTakeFirstOrThrow();
  const row = await db
    .insertInto("categories")
    .values({ ...SYNC, budget_id: budgetId, category_group_id: group.id, name })
    .returning("id")
    .executeTakeFirstOrThrow();
  return row.id;
}

async function addPayee(budgetId: number, name: string) {
  const row = await db
    .insertInto("payees")
    .values({ ...SYNC, budget_id: budgetId, name })
    .returning("id")
    .executeTakeFirstOrThrow();
  return row.id;
}

const transaction = (budgetId: number, accountId: number) => ({
  ...SYNC,
  budget_id: budgetId,
  account_id: accountId,
  date: "2026-12-15",
  entered_at: new Date(),
  amount: -12_340,
});

/** One row in every table a budget can have, including both kinds of transfer. */
async function fillBudget(budgetId: number) {
  const inBudget = { ...SYNC, budget_id: budgetId };
  const checking = await addAccount(budgetId, "Checking");
  const savings = await addAccount(budgetId, "Savings", { account_type: "savings" });
  const category = await addCategory(budgetId, "Rent");
  const payee = await addPayee(budgetId, "Landlord");
  await db
    .updateTable("payees")
    .set({ default_category_id: category })
    .where("id", "=", payee)
    .execute();

  const schedule = await db
    .insertInto("scheduled_transactions")
    .values({
      ...inBudget,
      account_id: checking,
      date_first: "2026-12-15",
      date_next: "2027-01-15",
      frequency: "monthly",
      amount: -12_340,
      payee_id: payee,
    })
    .returning("id")
    .executeTakeFirstOrThrow();
  await db
    .insertInto("scheduled_transaction_splits")
    .values({
      ...inBudget,
      scheduled_transaction_id: schedule.id,
      amount: -12_340,
      category_id: category,
    })
    .execute();

  await db.transaction().execute(async (trx) => {
    const [out, back, parent, other] = await trx
      .insertInto("transactions")
      .values([
        transaction(budgetId, checking),
        transaction(budgetId, savings),
        {
          ...transaction(budgetId, checking),
          scheduled_transaction_id: schedule.id,
          scheduled_for: "2026-12-15",
        },
        transaction(budgetId, savings),
      ])
      .returning("id")
      .execute();
    const link = (id: number, to: number) =>
      trx
        .updateTable("transactions")
        .set({ transfer_transaction_id: to })
        .where("id", "=", id)
        .execute();
    await link(out.id, back.id);
    await link(back.id, out.id);

    const split = await trx
      .insertInto("transaction_splits")
      .values({
        ...inBudget,
        transaction_id: parent.id,
        amount: -12_340,
        category_id: category,
        transfer_transaction_id: other.id,
      })
      .returning("id")
      .executeTakeFirstOrThrow();
    await trx
      .updateTable("transactions")
      .set({ transfer_split_id: split.id })
      .where("id", "=", other.id)
      .execute();
  });

  await db
    .insertInto("monthly_category_budgets")
    .values({ ...inBudget, category_id: category, month: "2026-12-01", budgeted: 1_500_000 })
    .execute();
  await db
    .insertInto("category_targets")
    .values({
      ...inBudget,
      category_id: category,
      target_type: "upcoming_expense",
      amount: 1_500_000,
      start_month: "2026-12-01",
    })
    .execute();
  await db
    .insertInto("category_plans")
    .values({ ...inBudget, category_id: category })
    .execute();
  return { checking, category, payee };
}

async function rowCounts(budgetId: number) {
  const counts: Record<string, number> = {};
  for (const table of TABLES_IN_A_BUDGET) {
    const { rows } = await sql<{ n: number }>`
      SELECT count(*) AS n FROM ${sql.table(table)} WHERE budget_id = ${budgetId}
    `.execute(db);
    counts[table] = rows[0].n;
  }
  return counts;
}

describe.skipIf(!process.env.DATABASE_URL)("budget tables", () => {
  let userId: number;
  let mine: number;
  let other: number;
  const budgetIds: number[] = [];

  beforeAll(async () => {
    userId = await upsertUser(CLERK_ID, { email: null, name: null });
  });

  beforeEach(async () => {
    mine = await createBudget(userId, { name: "Mine", startMonth: "2026-12" });
    other = await createBudget(userId, { name: "Other", startMonth: "2026-12" });
    budgetIds.push(mine, other);
  });

  afterAll(async () => {
    await db.deleteFrom("budgets").where("id", "in", budgetIds).execute();
    await db.deleteFrom("users").where("id", "=", userId).execute();
    await getPool().end();
    global._pgPool = undefined;
  });

  describe("a row can't point into another budget", () => {
    it("rejects another budget's account, category or payee on a transaction", async () => {
      const account = await addAccount(mine, "Checking");
      const theirs = await fillBudget(other);
      const add = (values: object) =>
        db
          .insertInto("transactions")
          .values({ ...transaction(mine, account), ...values })
          .execute();

      await expect(add({ account_id: theirs.checking })).rejects.toThrow(/foreign key/);
      await expect(add({ category_id: theirs.category })).rejects.toThrow(/foreign key/);
      await expect(add({ payee_id: theirs.payee })).rejects.toThrow(/foreign key/);
      await expect(add({})).resolves.toBeDefined();
    });
  });

  describe("incomplete targets", () => {
    const COMPLETE = {
      ...SYNC,
      target_type: "regular_expense",
      amount: 1_500_000,
      target_date: "2027-01-01",
      frequency_unit: "month",
      frequency_interval: 1,
      start_month: "2026-12-01",
    } as const;

    async function addTarget(changes: Partial<Insertable<CategoryTargets>>) {
      const category_id = await addCategory(mine, "Rent");
      return db
        .insertInto("category_targets")
        .values({ ...COMPLETE, budget_id: mine, category_id, ...changes })
        .execute();
    }

    it.each([
      ["no repeat interval", { frequency_interval: null }],
      ["a repeat interval of 0", { frequency_interval: 0 }],
      ["no repeat unit", { frequency_unit: null }],
      ["no due date", { target_date: null }],
    ])("rejects a regular expense with %s", async (_, changes) => {
      await expect(addTarget(changes)).rejects.toThrow(/targets_fields_match_type/);
    });

    it("rejects an upcoming expense that repeats", async () => {
      await expect(addTarget({ target_type: "upcoming_expense" })).rejects.toThrow(
        /targets_fields_match_type/,
      );
    });

    it("accepts a complete regular expense", async () => {
      await expect(addTarget({})).resolves.toBeDefined();
    });
  });

  describe("names are unique within a budget, whatever the letter case", () => {
    it.each([
      ["an account", "accounts", addAccount],
      ["a payee", "payees", addPayee],
    ] as const)("for %s", async (_, table, add) => {
      const first = await add(mine, "Joint Account");
      await expect(add(mine, "joint account")).rejects.toThrow(/unique/);
      await expect(add(other, "Joint Account")).resolves.toBeDefined();

      await db.updateTable(table).set({ deleted_at: new Date() }).where("id", "=", first).execute();
      await expect(add(mine, "joint account")).resolves.toBeDefined();
    });
  });

  describe("deleting a budget", () => {
    it("removes all its rows and leaves other budgets alone", async () => {
      await fillBudget(mine);
      await fillBudget(other);
      const before = await rowCounts(other);
      // Proves every table really had something to delete.
      expect(Object.values(await rowCounts(mine)).every((n) => n > 0)).toBe(true);

      await db.deleteFrom("budgets").where("id", "=", mine).execute();

      expect(Object.values(await rowCounts(mine)).every((n) => n === 0)).toBe(true);
      expect(await rowCounts(other)).toEqual(before);
    });

    it("is the only way: an account that has transactions can't be deleted", async () => {
      const { checking } = await fillBudget(mine);
      await expect(db.deleteFrom("accounts").where("id", "=", checking).execute()).rejects.toThrow(
        /foreign key/,
      );
    });

    it("comes before deleting its owner, so no budget is left without one", async () => {
      await expect(db.deleteFrom("users").where("id", "=", userId).execute()).rejects.toThrow(
        /foreign key/,
      );
    });
  });
});
