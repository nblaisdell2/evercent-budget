-- Transactions, splits, and the schedules that create them (EV-21, batch 1).
-- The rules at the top of 0004_budgets_accounts_categories.sql apply here too.
--
-- Rules that need more than one row to check (split lines add up to the total,
-- which transactions may have no category, reconciled rows are locked) come
-- with the stories that build them: EV-33, EV-27/EV-31 and EV-108.

CREATE TYPE transaction_status AS ENUM ('pending', 'cleared', 'reconciled');

CREATE TYPE schedule_frequency AS ENUM (
  'never', 'daily', 'weekly', 'every_other_week', 'twice_a_month', 'every_4_weeks',
  'monthly', 'every_other_month', 'every_3_months', 'every_4_months',
  'twice_a_year', 'yearly', 'every_other_year'
);

CREATE TABLE scheduled_transactions (
  id            BIGSERIAL PRIMARY KEY,
  budget_id     BIGINT NOT NULL REFERENCES budgets (id) ON DELETE CASCADE,
  account_id    BIGINT NOT NULL,
  date_first    DATE NOT NULL,
  date_next     DATE NOT NULL,
  frequency     schedule_frequency NOT NULL,
  amount        BIGINT NOT NULL,
  payee_id      BIGINT,
  category_id   BIGINT,
  memo          TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at    TIMESTAMPTZ,
  sync_version  BIGINT NOT NULL,
  UNIQUE (budget_id, id),
  FOREIGN KEY (budget_id, account_id) REFERENCES accounts (budget_id, id),
  FOREIGN KEY (budget_id, payee_id) REFERENCES payees (budget_id, id),
  FOREIGN KEY (budget_id, category_id) REFERENCES categories (budget_id, id),
  CONSTRAINT scheduled_dates_order CHECK (date_next >= date_first)
);
CREATE INDEX scheduled_transactions_due ON scheduled_transactions (budget_id, date_next)
  WHERE deleted_at IS NULL;
CREATE INDEX scheduled_transactions_sync ON scheduled_transactions (budget_id, sync_version);

CREATE TABLE scheduled_transaction_splits (
  id                        BIGSERIAL PRIMARY KEY,
  budget_id                 BIGINT NOT NULL REFERENCES budgets (id) ON DELETE CASCADE,
  scheduled_transaction_id  BIGINT NOT NULL,
  amount                    BIGINT NOT NULL,
  category_id               BIGINT,
  payee_id                  BIGINT,
  memo                      TEXT,
  created_at                TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at                TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at                TIMESTAMPTZ,
  sync_version              BIGINT NOT NULL,
  FOREIGN KEY (budget_id, scheduled_transaction_id)
    REFERENCES scheduled_transactions (budget_id, id),
  FOREIGN KEY (budget_id, category_id) REFERENCES categories (budget_id, id),
  FOREIGN KEY (budget_id, payee_id) REFERENCES payees (budget_id, id)
);
CREATE INDEX scheduled_transaction_splits_parent
  ON scheduled_transaction_splits (scheduled_transaction_id);
CREATE INDEX scheduled_transaction_splits_sync
  ON scheduled_transaction_splits (budget_id, sync_version);

CREATE TABLE transactions (
  id                        BIGSERIAL PRIMARY KEY,
  budget_id                 BIGINT NOT NULL REFERENCES budgets (id) ON DELETE CASCADE,
  account_id                BIGINT NOT NULL,
  date                      DATE NOT NULL,
  entered_at                TIMESTAMPTZ NOT NULL,
  amount                    BIGINT NOT NULL,
  payee_id                  BIGINT,
  category_id               BIGINT,
  memo                      TEXT,
  status                    transaction_status NOT NULL DEFAULT 'pending',
  transfer_transaction_id   BIGINT UNIQUE,
  transfer_split_id         BIGINT UNIQUE,
  scheduled_transaction_id  BIGINT,
  scheduled_for             DATE,
  import_id                 VARCHAR(100),
  created_at                TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at                TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at                TIMESTAMPTZ,
  sync_version              BIGINT NOT NULL,
  UNIQUE (budget_id, id),
  -- Not limited to live rows, so a deleted import doesn't come back.
  CONSTRAINT transactions_import_once UNIQUE (account_id, import_id),
  -- One transaction per occurrence of a schedule, however often the job runs.
  CONSTRAINT transactions_occurrence_once UNIQUE (scheduled_transaction_id, scheduled_for),
  FOREIGN KEY (budget_id, account_id) REFERENCES accounts (budget_id, id),
  FOREIGN KEY (budget_id, payee_id) REFERENCES payees (budget_id, id),
  FOREIGN KEY (budget_id, category_id) REFERENCES categories (budget_id, id),
  FOREIGN KEY (budget_id, scheduled_transaction_id)
    REFERENCES scheduled_transactions (budget_id, id),
  -- The two sides of a transfer point at each other, so this is checked when
  -- the database transaction commits, once both rows exist.
  FOREIGN KEY (budget_id, transfer_transaction_id) REFERENCES transactions (budget_id, id)
    DEFERRABLE INITIALLY DEFERRED,
  CONSTRAINT transactions_one_transfer_side CHECK (
    transfer_transaction_id IS NULL OR transfer_split_id IS NULL
  ),
  CONSTRAINT transactions_not_own_transfer CHECK (transfer_transaction_id <> id),
  CONSTRAINT transactions_schedule_pair CHECK (
    (scheduled_transaction_id IS NULL) = (scheduled_for IS NULL)
  )
);
-- The register, and its running balance.
CREATE INDEX transactions_register ON transactions (account_id, date, entered_at)
  WHERE deleted_at IS NULL;
-- A category's activity.
CREATE INDEX transactions_category ON transactions (category_id, date)
  WHERE deleted_at IS NULL;
-- A month across the whole budget: the Activity card and reports.
CREATE INDEX transactions_budget_date ON transactions (budget_id, date)
  WHERE deleted_at IS NULL;
CREATE INDEX transactions_payee ON transactions (payee_id);
CREATE INDEX transactions_sync ON transactions (budget_id, sync_version);

CREATE TABLE transaction_splits (
  id                       BIGSERIAL PRIMARY KEY,
  budget_id                BIGINT NOT NULL REFERENCES budgets (id) ON DELETE CASCADE,
  transaction_id           BIGINT NOT NULL,
  amount                   BIGINT NOT NULL,
  category_id              BIGINT,
  payee_id                 BIGINT,
  memo                     TEXT,
  transfer_transaction_id  BIGINT UNIQUE,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at               TIMESTAMPTZ,
  sync_version             BIGINT NOT NULL,
  UNIQUE (budget_id, id),
  FOREIGN KEY (budget_id, transaction_id) REFERENCES transactions (budget_id, id),
  FOREIGN KEY (budget_id, category_id) REFERENCES categories (budget_id, id),
  FOREIGN KEY (budget_id, payee_id) REFERENCES payees (budget_id, id),
  FOREIGN KEY (budget_id, transfer_transaction_id) REFERENCES transactions (budget_id, id)
    DEFERRABLE INITIALLY DEFERRED
);
CREATE INDEX transaction_splits_parent ON transaction_splits (transaction_id);
CREATE INDEX transaction_splits_category ON transaction_splits (category_id);
CREATE INDEX transaction_splits_sync ON transaction_splits (budget_id, sync_version);

-- Added here because the two tables refer to each other.
ALTER TABLE transactions
  ADD CONSTRAINT transactions_transfer_split_fkey
  FOREIGN KEY (budget_id, transfer_split_id) REFERENCES transaction_splits (budget_id, id)
  DEFERRABLE INITIALLY DEFERRED;

CREATE TRIGGER set_updated_at BEFORE UPDATE ON scheduled_transactions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON scheduled_transaction_splits
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON transactions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON transaction_splits
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
