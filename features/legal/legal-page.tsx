import type { ReactNode } from "react";
import { SiteFooter } from "@/features/landing/site-footer";
import { SiteHeader } from "@/features/landing/site-header";
import { cn } from "@/lib/cn";
import { SUPPORT_EMAIL } from "@/lib/support";

/*
 * The shared look of EverCent's legal pages (/privacy and /terms): the short
 * version up top, a contents list, and the full text in sections. The wording
 * itself lives in each page.
 */

/** A section's address on the page (`#id`) and its heading. */
export type LegalSectionInfo = { id: string; title: string };

const FOCUS_RING =
  "rounded-card focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-accent";

/** A link inside the text. */
export const TEXT_LINK = cn(
  FOCUS_RING,
  "font-semibold text-fg-accent underline decoration-border-accent underline-offset-4 transition-colors hover:text-fg-primary",
);

export function SupportEmailLink() {
  return (
    <a href={`mailto:${SUPPORT_EMAIL}`} className={cn(TEXT_LINK, "wrap-anywhere")}>
      {SUPPORT_EMAIL}
    </a>
  );
}

/** One part of the page. The scroll margin keeps its heading clear of the sticky header. */
export function LegalSection({
  section,
  children,
}: {
  section: LegalSectionInfo;
  children: ReactNode;
}) {
  return (
    <section
      id={section.id}
      aria-labelledby={`${section.id}-heading`}
      className="scroll-mt-24 text-body font-medium text-fg-secondary"
    >
      <h2 id={`${section.id}-heading`} className="text-title font-bold text-fg-primary">
        {section.title}
      </h2>
      <div className="mt-3 space-y-4">{children}</div>
    </section>
  );
}

/** A ruled list of terms and what they mean, the term beside its text where there's room. */
export function TermList({ items }: { items: { term: string; detail: ReactNode }[] }) {
  return (
    <dl>
      {items.map((item) => (
        <div
          key={item.term}
          className="border-t border-border-rule py-3.5 sm:grid sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6"
        >
          <dt className="font-bold text-fg-primary">{item.term}</dt>
          <dd>{item.detail}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * The frame around a legal page's sections. The short version borrows the
 * budget table's shape, a label with its answer in a pill on the right, so the
 * questions most people have are settled in one glance.
 */
export function LegalPage({
  title,
  intro,
  effectiveDate,
  shortVersion,
  sections,
  children,
}: {
  title: string;
  intro: string;
  effectiveDate: { iso: string; text: string };
  shortVersion: { question: string; answer: string }[];
  /** Every section, in the order they appear in `children`. */
  sections: LegalSectionInfo[];
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface-app text-fg-primary">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-14 pb-18 sm:px-6 sm:pt-20 lg:px-8 lg:pb-28">
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-20">
          <div>
            <h1 className="text-section font-extrabold">{title}</h1>
            <p className="mt-4.5 max-w-136 text-lede font-medium text-fg-secondary">{intro}</p>
            <p className="mt-4.5 text-body font-medium text-fg-muted">
              In effect from <time dateTime={effectiveDate.iso}>{effectiveDate.text}</time>
            </p>
          </div>

          <section
            aria-labelledby="short-version-heading"
            className="rounded-hero bg-surface-rail px-5 py-4.5"
          >
            <h2 id="short-version-heading" className="text-body font-bold">
              The short version
            </h2>
            <dl className="mt-2.5">
              {shortVersion.map((item) => (
                <div
                  key={item.question}
                  className="flex items-center justify-between gap-4 border-t border-border-rule py-2.5"
                >
                  <dt className="text-body font-medium text-fg-secondary">{item.question}</dt>
                  <dd className="min-w-14 shrink-0 rounded-card bg-surface-control-solid px-2.5 py-0.5 text-center text-nav font-bold">
                    {item.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <div className="mt-14 grid gap-12 border-t border-border-rule pt-10 lg:mt-18 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-20 lg:pt-14">
          <nav aria-labelledby="contents-heading" className="self-start lg:sticky lg:top-24">
            <h2 id="contents-heading" className="text-body font-bold">
              On this page
            </h2>
            <ul className="mt-3 space-y-1.5 text-nav font-semibold">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className={cn(
                      FOCUS_RING,
                      "inline-flex min-h-6 items-center text-fg-secondary transition-colors hover:text-fg-primary",
                    )}
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="max-w-176 space-y-14">{children}</div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
