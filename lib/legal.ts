/**
 * EverCent's legal pages, in one place: their addresses, their dates and who
 * is behind them. The footer, Clerk's sign-up card and the pages themselves
 * read these, so they can't disagree.
 */

/** The public privacy policy (app/privacy/page.tsx). */
export const PRIVACY_URL = "/privacy";

/**
 * The id of the policy's deletion instructions. `/privacy#delete-your-data` is
 * given to outside services that ask how people delete their data, so don't
 * rename it.
 */
export const DELETE_DATA_ID = "delete-your-data";

/** The public Terms of Service (app/terms/page.tsx). */
export const TERMS_URL = "/terms";

/**
 * The id of the terms' refund rules. `/terms#refunds` is the refund policy
 * address to give Stripe, so don't rename it.
 */
export const REFUNDS_ID = "refunds";

/** The business that runs EverCent. */
export const LEGAL_ENTITY = "EverCent LLC";

/**
 * When the current privacy policy took effect. Change it whenever the policy's
 * meaning changes, not for typos. The policy also promises to email account
 * holders before a significant change.
 */
export const PRIVACY_EFFECTIVE_DATE = { iso: "2026-12-28", text: "December 28, 2026" };

/** When the current terms took effect. The same rules apply as for the privacy policy's date. */
export const TERMS_EFFECTIVE_DATE = { iso: "2026-12-28", text: "December 28, 2026" };
