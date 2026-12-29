import { afterAll, describe, expect, it } from "vitest";
import { db, getPool } from "@/lib/db";
import { createBudget } from "./budgets";
import { upsertUser } from "./users";

const CLERK_ID = `test_budgets_${process.pid}_${Date.now()}`;

describe.skipIf(!process.env.DATABASE_URL)("createBudget", () => {
  const budgetIds: number[] = [];

  afterAll(async () => {
    if (budgetIds.length) await db.deleteFrom("budgets").where("id", "in", budgetIds).execute();
    await db.deleteFrom("users").where("clerk_user_id", "=", CLERK_ID).execute();
    await getPool().end();
    global._pgPool = undefined;
  });

  it("gives a new budget one owner, the default groups and the system rows", async () => {
    const userId = await upsertUser(CLERK_ID, { email: null, name: null });
    const budgetId = await createBudget(userId, { name: "My Budget", startMonth: "2026-12" });
    budgetIds.push(budgetId);

    const budget = await db
      .selectFrom("budgets")
      .select(["name", "start_month", "currency_code", "server_knowledge"])
      .where("id", "=", budgetId)
      .executeTakeFirstOrThrow();
    expect(budget).toEqual({
      name: "My Budget",
      start_month: "2026-12-01",
      currency_code: "USD",
      server_knowledge: 1,
    });

    const members = await db
      .selectFrom("budget_members")
      .select(["user_id", "role"])
      .where("budget_id", "=", budgetId)
      .execute();
    expect(members).toEqual([{ user_id: userId, role: "owner" }]);

    const groups = await db
      .selectFrom("category_groups")
      .select(["name", "system_type", "is_hidden"])
      .where("budget_id", "=", budgetId)
      .orderBy("display_order")
      .execute();
    expect(groups).toEqual([
      { name: "Credit Cards", system_type: "credit_card_payments", is_hidden: false },
      { name: "Fixed Expenses", system_type: null, is_hidden: false },
      { name: "Variable Expenses", system_type: null, is_hidden: false },
      { name: "Savings", system_type: null, is_hidden: false },
      { name: "Internal", system_type: "internal", is_hidden: true },
    ]);

    const categories = await db
      .selectFrom("categories")
      .innerJoin("category_groups", "category_groups.id", "categories.category_group_id")
      .select(["categories.system_type", "category_groups.system_type as group_type"])
      .where("categories.budget_id", "=", budgetId)
      .execute();
    expect(categories).toEqual([{ system_type: "ready_to_assign", group_type: "internal" }]);

    const payees = await db
      .selectFrom("payees")
      .select("system_type")
      .where("budget_id", "=", budgetId)
      .execute();
    expect(payees.map((p) => p.system_type).sort()).toEqual([
      "manual_balance_adjustment",
      "reconciliation_adjustment",
      "starting_balance",
    ]);
  });

  it("opens the first budget by default, and a second one doesn't replace it", async () => {
    const userId = await upsertUser(CLERK_ID, { email: null, name: null });
    budgetIds.push(await createBudget(userId, { name: "Side business", startMonth: "2027-01" }));

    const user = await db
      .selectFrom("users")
      .select("default_budget_id")
      .where("id", "=", userId)
      .executeTakeFirstOrThrow();
    expect(user.default_budget_id).toBe(budgetIds[0]);
  });
});
