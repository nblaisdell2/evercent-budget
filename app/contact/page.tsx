import type { Metadata } from "next";
import { SiteFooter } from "@/features/landing/site-footer";
import { SiteHeader } from "@/features/landing/site-header";
import { SUPPORT_EMAIL } from "@/lib/support";

export const metadata: Metadata = {
  title: "Contact support | EverCent",
  description: `Email EverCent support at ${SUPPORT_EMAIL}. We reply within 2 business days.`,
};

/** What makes a problem quick to answer, in the order someone would tell it. */
const HELPFUL_DETAILS = [
  {
    term: "What you were doing",
    detail: "The page you were on, and what you expected to happen.",
  },
  {
    term: "What happened instead",
    detail: "The exact wording of any error message, and roughly when you saw it.",
  },
  {
    term: "What you were using",
    detail: "Your device and browser, such as Chrome on Windows or Safari on an iPhone.",
  },
  {
    term: "Your account email",
    detail: "Only if it's different from the address you're writing from.",
  },
];

/**
 * The public contact page. The address is the page's one job, so it's the
 * largest thing after the title, and it's written out in full so it can be
 * copied by anyone whose browser doesn't open an email app.
 */
export default function ContactPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-surface-app text-fg-primary">
      <SiteHeader />

      <main className="mx-auto grid w-full max-w-6xl flex-1 content-start gap-14 px-4 pt-14 pb-18 sm:px-6 sm:pt-20 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-20 lg:px-8 lg:pb-28">
        <div>
          <h1 className="text-section font-extrabold">Contact support</h1>
          <p className="mt-4.5 max-w-136 text-lede font-medium text-fg-secondary">
            Email us with a question about EverCent, or when something isn&apos;t working. We reply
            within 2 business days.
          </p>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="mt-9 inline-block rounded-card text-[clamp(1.5rem,1rem+2.6vw,2.75rem)] leading-tight font-extrabold tracking-tight wrap-anywhere text-fg-accent underline decoration-border-accent decoration-2 underline-offset-8 transition-colors hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-border-accent"
          >
            {SUPPORT_EMAIL}
          </a>

          <section
            aria-labelledby="leave-out-heading"
            className="mt-12 max-w-136 rounded-hero bg-surface-control px-5 py-4.5"
          >
            <h2 id="leave-out-heading" className="text-body font-bold">
              Never send passwords or card numbers
            </h2>
            <p className="mt-1 text-body font-medium text-fg-secondary">
              Leave out sign-in codes and bank account numbers too. We&apos;ll never ask for any of
              them.
            </p>
          </section>
        </div>

        <div>
          <section aria-labelledby="include-heading">
            <h2 id="include-heading" className="text-title font-bold">
              If something isn&apos;t working, tell us
            </h2>
            <dl className="mt-5">
              {HELPFUL_DETAILS.map((item) => (
                <div key={item.term} className="border-t border-border-rule py-4">
                  <dt className="text-body font-bold">{item.term}</dt>
                  <dd className="mt-0.5 text-body font-medium text-fg-secondary">{item.detail}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
