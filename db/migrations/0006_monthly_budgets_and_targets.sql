-- What's assigned to each category per month, and what each category is for
-- (EV-21, batch 1). The rules at the top of
-- 0004_budgets_accounts_categories.sql apply here too.
--
-- These tables use the category (and month) as their key, so saving the same
-- thing twice updates one row instead of creating a second.

CREATE TYPE target_type AS ENUM ('regular_expense', 'upcoming_expense');

CREATE TYPE frequency_unit AS ENUM ('month', 'year');

-- Never deleted: un-assigning sets budgeted to 0, so there's no deleted_at.
CREATE TABLE monthly_category_budgets (
  budget_id     BIGINT NOT NULL REFERENCES budgets (id) ON DELETE CASCADE,
  category_id   BIGINT NOT NULL,
  month         DATE NOT NULL,
  budgeted      BIGINT NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  sync_version  BIGINT NOT NULL,
  PRIMARY KEY (category_id, month),
  FOREIGN KEY (budget_id, category_id) REFERENCES categories (budget_id, id),
  CONSTRAINT mcb_month_first_day CHECK (extract(day FROM month) = 1)
);
CREATE INDEX monthly_category_budgets_month ON monthly_category_budgets (budget_id, month);
CREATE INDEX monthly_category_budgets_sync ON monthly_category_budgets (budget_id, sync_version);

CREATE TABLE category_targets (
  budget_id              BIGINT NOT NULL REFERENCES budgets (id) ON DELETE CASCADE,
  category_id            BIGINT PRIMARY KEY,
  target_type            target_type NOT NULL,
  amount                 BIGINT NOT NULL,
  target_date            DATE,
  frequency_unit         frequency_unit,
  frequency_interval     INTEGER,
  start_month            DATE NOT NULL,
  multiple_transactions  BOOLEAN NOT NULL DEFAULT false,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at             TIMESTAMPTZ,
  sync_version           BIGINT NOT NULL,
  FOREIGN KEY (budget_id, category_id) REFERENCES categories (budget_id, id),
  CONSTRAINT targets_amount_positive CHECK (amount > 0),
  -- "IS NOT NULL" is spelled out for the interval because a CHECK lets a row
  -- through when a comparison with NULL makes the result unknown.
  CONSTRAINT targets_fields_match_type CHECK (
    (target_type = 'regular_expense'
      AND target_date IS NOT NULL
      AND frequency_unit IS NOT NULL
      AND frequency_interval IS NOT NULL
      AND frequency_interval >= 1)
    OR (target_type = 'upcoming_expense'
      AND frequency_unit IS NULL
      AND frequency_interval IS NULL)
  ),
  CONSTRAINT targets_start_month_first_day CHECK (extract(day FROM start_month) = 1)
);
CREATE INDEX category_targets_sync ON category_targets (budget_id, sync_version);

-- Never deleted (exclude the category instead), so there's no deleted_at.
CREATE TABLE category_plans (
  budget_id       BIGINT NOT NULL REFERENCES budgets (id) ON DELETE CASCADE,
  category_id     BIGINT PRIMARY KEY,
  monthly_amount  BIGINT NOT NULL DEFAULT 0,
  extra_amount    BIGINT NOT NULL DEFAULT 0,
  is_excluded     BOOLEAN NOT NULL DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  sync_version    BIGINT NOT NULL,
  FOREIGN KEY (budget_id, category_id) REFERENCES categories (budget_id, id),
  CONSTRAINT plans_amounts_not_negative CHECK (monthly_amount >= 0 AND extra_amount >= 0)
);
CREATE INDEX category_plans_sync ON category_plans (budget_id, sync_version);

CREATE TRIGGER set_updated_at BEFORE UPDATE ON monthly_category_budgets
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON category_targets
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON category_plans
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
