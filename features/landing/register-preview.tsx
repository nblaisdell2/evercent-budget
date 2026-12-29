import { formatMoneyAbs, type Milliunits } from "@/lib/format/currency";
import { cn } from "@/lib/cn";

/**
 * A still of an account's transaction register for the landing page: the
 * account's balances up top, then each transaction with its category and where
 * it stands: pending (switch off), posted (switch on), or locked so it can't be
 * changed by accident.
 *
 * Responds to its own width (a container query), not the window's: when the
 * card is narrow it drops the Category and Credit columns rather than squeeze.
 */

type Status = "pending" | "posted" | "locked";

type Txn = {
  date: string;
  payee: string;
  category: string;
  /** Money out (a charge) is a debit; money in (a payment) is a credit. */
  debit?: Milliunits;
  credit?: Milliunits;
  status: Status;
};

const TRANSACTIONS: Txn[] = [
  { date: "Nov 14", payee: "Kroger", category: "Groceries", debit: 22_840, status: "pending" },
  {
    date: "Nov 13",
    payee: "Pizza Palace",
    category: "Dining out",
    debit: 12_400,
    status: "pending",
  },
  { date: "Nov 12", payee: "Shell", category: "Gas", debit: 41_200, status: "posted" },
  {
    date: "Nov 10",
    payee: "Card payment",
    category: "Transfer",
    credit: 250_000,
    status: "posted",
  },
  { date: "Nov 3", payee: "Target", category: "Household", debit: 64_870, status: "locked" },
  { date: "Nov 1", payee: "City Electric", category: "Electric", debit: 118_300, status: "locked" },
];

/* Narrow cards drop Category and Credit; @max-md is the card's own width. */
const COLS =
  "grid grid-cols-[3.75rem_minmax(0,1.2fr)_minmax(0,1fr)_4.5rem_4.5rem_2.75rem] items-center gap-x-2 " +
  "@max-md/register:grid-cols-[3.25rem_minmax(0,1fr)_4.5rem_2.5rem]";
const WIDE_ONLY = "@max-md/register:hidden";
const NARROW_ONLY = "hidden @max-md/register:inline";

function Balance({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "inflow" | "owed";
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 sm:block sm:text-right">
      <span className="block text-[0.75rem] font-medium text-fg-muted">{label}</span>
      <span
        className={cn(
          "block text-[1.125rem] leading-tight font-bold tabular-nums",
          tone === "inflow" ? "text-money-inflow" : "text-money-owed",
        )}
      >
        {value}
      </span>
    </div>
  );
}

function StatusMark({ status }: { status: Status }) {
  if (status === "locked") {
    return (
      <svg viewBox="0 0 16 16" className="size-3.5 fill-surface-control-strong">
        <path d="M4.5 7V5a3.5 3.5 0 1 1 7 0v2h.5A1.5 1.5 0 0 1 13.5 8.5v5A1.5 1.5 0 0 1 12 15H4a1.5 1.5 0 0 1-1.5-1.5v-5A1.5 1.5 0 0 1 4 7h.5Zm1.75 0h3.5V5a1.75 1.75 0 1 0-3.5 0v2Z" />
      </svg>
    );
  }

  const on = status === "posted";
  return (
    <span
      className={cn(
        "flex h-4 w-7 items-center rounded-full px-0.5",
        on ? "justify-end bg-surface-control-strong" : "justify-start bg-border-control/60",
      )}
    >
      <span className="size-3 rounded-full bg-fg-primary" />
    </span>
  );
}

export function RegisterPreview() {
  return (
    <figure className="@container/register overflow-hidden rounded-hero border border-border-rule bg-surface-app">
      <figcaption className="sr-only">
        A sample account register for a rewards credit card: balance $533.74, $35.24 pending, and a
        true balance of $498.50. Six recent transactions, each with a category. The two newest are
        pending, two are posted, and two older ones are locked.
      </figcaption>

      <div aria-hidden="true">
        <div className="flex flex-col gap-3.5 bg-surface-rail p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
          <div>
            <p className="text-[1.375rem] leading-tight font-extrabold text-fg-primary">
              Rewards card
            </p>
            <p className="mt-0.5 text-[0.8125rem] font-medium text-fg-muted">Credit card</p>
          </div>
          <div className="grid gap-1.5 sm:grid-cols-3 sm:gap-5">
            <Balance label="Balance" value="$533.74" tone="inflow" />
            <Balance label="Pending" value="-$35.24" tone="owed" />
            <Balance label="“True” balance" value="$498.50" tone="inflow" />
          </div>
        </div>

        <div
          className={cn(
            COLS,
            "h-rowhead border-y border-border-rule border-t-border-accent px-3 text-colhead font-medium text-fg-muted",
          )}
        >
          <span>Date</span>
          <span>Recipient</span>
          <span className={WIDE_ONLY}>Category</span>
          <span className="text-right">
            <span className={WIDE_ONLY}>Debit</span>
            <span className={NARROW_ONLY}>Amount</span>
          </span>
          <span className={cn("text-right", WIDE_ONLY)}>Credit</span>
          <span className="text-center">Posted</span>
        </div>

        {TRANSACTIONS.map((txn) => (
          <div
            key={txn.payee}
            className={cn(
              COLS,
              "h-row border-b border-border-rule px-3 text-row font-medium last:border-b-0 odd:bg-surface-row-group even:bg-surface-rail",
            )}
          >
            <span className="text-fg-secondary tabular-nums">{txn.date}</span>
            <span className="truncate text-fg-primary">{txn.payee}</span>
            <span className={cn("truncate text-fg-secondary", WIDE_ONLY)}>{txn.category}</span>
            <span className="text-right text-fg-primary tabular-nums">
              {txn.debit ? (
                formatMoneyAbs(txn.debit)
              ) : (
                // Narrow cards have no Credit column, so a credit shows here instead.
                <span className={cn("text-money-inflow", NARROW_ONLY)}>
                  +{formatMoneyAbs(txn.credit ?? 0)}
                </span>
              )}
            </span>
            <span className={cn("text-right text-money-inflow tabular-nums", WIDE_ONLY)}>
              {txn.credit ? formatMoneyAbs(txn.credit) : ""}
            </span>
            <span className="grid place-items-center">
              <StatusMark status={txn.status} />
            </span>
          </div>
        ))}
      </div>
    </figure>
  );
}
