import { db } from "@/lib/db";
import {
  DEFAULT_CATEGORY_GROUPS,
  INTERNAL_GROUP_NAME,
  READY_TO_ASSIGN_NAME,
  SYSTEM_PAYEES,
} from "@/lib/domain/default-budget";
import type { MonthKey } from "@/lib/domain/types";

export interface CreateBudgetInput {
  name: string;
  /** The budget's first month, "2026-12". */
  startMonth: MonthKey;
}

/** The first write to a budget. Later writes count up from here. */
const FIRST_SYNC_VERSION = 1;

/**
 * Create a budget owned by this user, with its default category groups, the
 * Ready to Assign category and the system payees. All of it or none of it.
 *
 * The person's first budget also becomes the one that opens by default.
 * Returns the new budget's id.
 */
export async function createBudget(userId: number, input: CreateBudgetInput): Promise<number> {
  return db.transaction().execute(async (trx) => {
    const { id: budgetId } = await trx
      .insertInto("budgets")
      .values({
        name: input.name,
        start_month: `${input.startMonth}-01`,
        server_knowledge: FIRST_SYNC_VERSION,
      })
      .returning("id")
      .executeTakeFirstOrThrow();

    const inBudget = { budget_id: budgetId, sync_version: FIRST_SYNC_VERSION };

    await trx
      .insertInto("budget_members")
      .values({ ...inBudget, user_id: userId, role: "owner" })
      .execute();

    await trx
      .insertInto("category_groups")
      .values(
        DEFAULT_CATEGORY_GROUPS.map((group, index) => ({
          ...inBudget,
          name: group.name,
          system_type: group.systemType,
          display_order: index,
        })),
      )
      .execute();

    const internalGroup = await trx
      .insertInto("category_groups")
      .values({
        ...inBudget,
        name: INTERNAL_GROUP_NAME,
        system_type: "internal",
        is_hidden: true,
        display_order: DEFAULT_CATEGORY_GROUPS.length,
      })
      .returning("id")
      .executeTakeFirstOrThrow();

    await trx
      .insertInto("categories")
      .values({
        ...inBudget,
        category_group_id: internalGroup.id,
        name: READY_TO_ASSIGN_NAME,
        system_type: "ready_to_assign",
      })
      .execute();

    await trx
      .insertInto("payees")
      .values(
        SYSTEM_PAYEES.map((payee) => ({
          ...inBudget,
          name: payee.name,
          system_type: payee.systemType,
        })),
      )
      .execute();

    await trx
      .updateTable("users")
      .set({ default_budget_id: budgetId })
      .where("id", "=", userId)
      .where("default_budget_id", "is", null)
      .execute();

    return budgetId;
  });
}
