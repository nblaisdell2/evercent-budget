-- Budgets, who can use them, and what's in them: accounts, categories, payees
-- (EV-21, batch 1 of 2). The full design, with the reasoning behind each rule,
-- is db/evercent-budget-v3.dbml.
--
-- Rules every budget table follows:
--   money         BIGINT milliunits: $1.00 = 1000. Positive is money in.
--   budget_id     On every table, and it cascades: deleting a budget removes
--                 everything in it (EV-56). Links between two rows of a budget
--                 use (budget_id, id), so a row can't point into another
--                 budget, and they don't cascade, so an account that still has
--                 transactions can't be deleted by mistake.
--   sync_version  The budget's server_knowledge at the time of the write. No
--                 default, on purpose: a write that forgets it must fail,
--                 because the row would otherwise never reach other devices.
--   deleted_at    Rows are marked deleted, not removed, so deletions sync.

-- Names that ignore letter case ("Checking" = "checking").
CREATE EXTENSION IF NOT EXISTS citext;

CREATE FUNCTION set_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TYPE budget_member_role AS ENUM ('owner', 'editor', 'viewer');

CREATE TYPE account_type AS ENUM (
  'checking', 'savings', 'cash',
  'credit_card', 'line_of_credit',
  'other_asset', 'other_liability',
  'mortgage', 'auto_loan', 'student_loan', 'personal_loan', 'medical_debt', 'other_debt'
);

CREATE TYPE category_group_system_type AS ENUM ('internal', 'credit_card_payments');

CREATE TYPE category_system_type AS ENUM ('ready_to_assign', 'credit_card_payment');

CREATE TYPE payee_system_type AS ENUM (
  'starting_balance', 'reconciliation_adjustment', 'manual_balance_adjustment'
);

-- ---------------------------------------------------------------------------
-- Budgets and members
-- ---------------------------------------------------------------------------

CREATE TABLE budgets (
  id                   BIGSERIAL PRIMARY KEY,
  name                 VARCHAR(255) NOT NULL,
  start_month          DATE NOT NULL,
  currency_code        CHAR(3) NOT NULL DEFAULT 'USD',
  number_format        VARCHAR(20) NOT NULL DEFAULT '123,456.78',
  date_format          VARCHAR(20) NOT NULL DEFAULT 'MM/DD/YYYY',
  months_ahead_target  INTEGER NOT NULL DEFAULT 6,
  server_knowledge     BIGINT NOT NULL DEFAULT 0,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at           TIMESTAMPTZ,
  CONSTRAINT budgets_start_month_first_day CHECK (extract(day FROM start_month) = 1),
  CONSTRAINT budgets_months_ahead_positive CHECK (months_ahead_target >= 1)
);

-- user_id doesn't cascade: deleting a person must delete the budgets they own
-- first, never leave a budget behind that nobody owns.
CREATE TABLE budget_members (
  budget_id     BIGINT NOT NULL REFERENCES budgets (id) ON DELETE CASCADE,
  user_id       BIGINT NOT NULL REFERENCES users (id),
  role          budget_member_role NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at    TIMESTAMPTZ,
  sync_version  BIGINT NOT NULL,
  PRIMARY KEY (budget_id, user_id)
);
CREATE INDEX budget_members_user ON budget_members (user_id);
CREATE UNIQUE INDEX budget_members_one_owner ON budget_members (budget_id)
  WHERE role = 'owner' AND deleted_at IS NULL;
CREATE INDEX budget_members_sync ON budget_members (budget_id, sync_version);

-- Both are optional so the code that's already live keeps working: it creates
-- users without them.
ALTER TABLE users
  ADD COLUMN timezone VARCHAR(64),
  ADD COLUMN default_budget_id BIGINT REFERENCES budgets (id) ON DELETE SET NULL;
CREATE INDEX users_default_budget ON users (default_budget_id);

-- ---------------------------------------------------------------------------
-- Accounts
-- ---------------------------------------------------------------------------

CREATE TABLE accounts (
  id                     BIGSERIAL PRIMARY KEY,
  budget_id              BIGINT NOT NULL REFERENCES budgets (id) ON DELETE CASCADE,
  name                   CITEXT NOT NULL,
  account_type           account_type NOT NULL,
  is_on_budget           BOOLEAN NOT NULL,
  is_closed              BOOLEAN NOT NULL DEFAULT false,
  display_order          INTEGER NOT NULL DEFAULT 0,
  last_reconciled_at     TIMESTAMPTZ,
  note                   TEXT,
  debt_original_balance  BIGINT,
  debt_start_date        DATE,
  debt_term_months       INTEGER,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at             TIMESTAMPTZ,
  sync_version           BIGINT NOT NULL,
  UNIQUE (budget_id, id),
  CONSTRAINT accounts_name_length CHECK (char_length(name) BETWEEN 1 AND 255),
  CONSTRAINT accounts_on_budget_types CHECK (
    NOT is_on_budget
    OR account_type IN ('checking', 'savings', 'cash', 'credit_card', 'line_of_credit')
  ),
  CONSTRAINT accounts_debt_fields_only_on_debt CHECK (
    account_type IN ('mortgage', 'auto_loan', 'student_loan', 'personal_loan', 'medical_debt', 'other_debt')
    OR (debt_original_balance IS NULL AND debt_start_date IS NULL AND debt_term_months IS NULL)
  )
);
CREATE UNIQUE INDEX accounts_name_unique ON accounts (budget_id, name) WHERE deleted_at IS NULL;
CREATE INDEX accounts_order ON accounts (budget_id, display_order);
CREATE INDEX accounts_sync ON accounts (budget_id, sync_version);

-- ---------------------------------------------------------------------------
-- Category groups and categories
-- ---------------------------------------------------------------------------

CREATE TABLE category_groups (
  id             BIGSERIAL PRIMARY KEY,
  budget_id      BIGINT NOT NULL REFERENCES budgets (id) ON DELETE CASCADE,
  name           VARCHAR(255) NOT NULL,
  display_order  INTEGER NOT NULL DEFAULT 0,
  system_type    category_group_system_type,
  is_hidden      BOOLEAN NOT NULL DEFAULT false,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at     TIMESTAMPTZ,
  sync_version   BIGINT NOT NULL,
  UNIQUE (budget_id, id),
  -- NULLs don't clash, so this limits only the system groups to one each.
  CONSTRAINT category_groups_one_of_each_system_type UNIQUE (budget_id, system_type)
);
CREATE INDEX category_groups_order ON category_groups (budget_id, display_order);
CREATE INDEX category_groups_sync ON category_groups (budget_id, sync_version);

CREATE TABLE categories (
  id                 BIGSERIAL PRIMARY KEY,
  budget_id          BIGINT NOT NULL REFERENCES budgets (id) ON DELETE CASCADE,
  category_group_id  BIGINT NOT NULL,
  name               VARCHAR(255) NOT NULL,
  display_order      INTEGER NOT NULL DEFAULT 0,
  system_type        category_system_type,
  linked_account_id  BIGINT UNIQUE,
  is_hidden          BOOLEAN NOT NULL DEFAULT false,
  note               TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at         TIMESTAMPTZ,
  sync_version       BIGINT NOT NULL,
  UNIQUE (budget_id, id),
  FOREIGN KEY (budget_id, category_group_id) REFERENCES category_groups (budget_id, id),
  FOREIGN KEY (budget_id, linked_account_id) REFERENCES accounts (budget_id, id),
  CONSTRAINT categories_payment_link CHECK (
    (system_type IS NOT DISTINCT FROM 'credit_card_payment') = (linked_account_id IS NOT NULL)
  )
);
CREATE INDEX categories_order ON categories (category_group_id, display_order);
CREATE UNIQUE INDEX categories_one_ready_to_assign ON categories (budget_id)
  WHERE system_type = 'ready_to_assign';
CREATE INDEX categories_sync ON categories (budget_id, sync_version);

-- ---------------------------------------------------------------------------
-- Payees
-- ---------------------------------------------------------------------------

CREATE TABLE payees (
  id                   BIGSERIAL PRIMARY KEY,
  budget_id            BIGINT NOT NULL REFERENCES budgets (id) ON DELETE CASCADE,
  name                 CITEXT NOT NULL,
  default_category_id  BIGINT,
  transfer_account_id  BIGINT UNIQUE,
  system_type          payee_system_type,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at           TIMESTAMPTZ,
  sync_version         BIGINT NOT NULL,
  UNIQUE (budget_id, id),
  CONSTRAINT payees_one_of_each_system_type UNIQUE (budget_id, system_type),
  FOREIGN KEY (budget_id, default_category_id) REFERENCES categories (budget_id, id),
  FOREIGN KEY (budget_id, transfer_account_id) REFERENCES accounts (budget_id, id),
  CONSTRAINT payees_one_kind CHECK (transfer_account_id IS NULL OR system_type IS NULL),
  CONSTRAINT payees_transfer_no_default_category CHECK (
    transfer_account_id IS NULL OR default_category_id IS NULL
  )
);
CREATE UNIQUE INDEX payees_name_unique ON payees (budget_id, name) WHERE deleted_at IS NULL;
CREATE INDEX payees_sync ON payees (budget_id, sync_version);

-- ---------------------------------------------------------------------------
-- updated_at keeps itself current
-- ---------------------------------------------------------------------------

CREATE TRIGGER set_updated_at BEFORE UPDATE ON budgets
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON budget_members
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON accounts
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON category_groups
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON payees
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
