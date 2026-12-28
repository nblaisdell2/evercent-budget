import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { SiteFooter } from "@/features/landing/site-footer";
import { SiteHeader } from "@/features/landing/site-header";
import { cn } from "@/lib/cn";
import { DELETE_DATA_ID, LEGAL_ENTITY, PRIVACY_EFFECTIVE_DATE } from "@/lib/legal";
import { CONTACT_URL, SUPPORT_EMAIL } from "@/lib/support";

export const metadata: Metadata = {
  title: "Privacy policy | EverCent",
  description:
    "What EverCent collects, why, who handles it for us, and how to get a copy of your data or delete it.",
};

/*
 * This page is a set of promises about what the code and our services do.
 * README "Privacy policy" lists which changes elsewhere mean changing it.
 */

/** The questions people come with, answered before the full policy. */
const SHORT_VERSION = [
  { question: "Do we connect to your bank?", answer: "No" },
  { question: "Do we sell your data?", answer: "No" },
  { question: "Do we show ads or use ad trackers?", answer: "No" },
  { question: "Can you get a copy of your data?", answer: "Yes" },
  { question: "Can you have it all deleted?", answer: "Yes" },
];

const COLLECTED = [
  {
    term: "Your account",
    detail:
      "Your email address, your name if you give one, and when you created your account and last used it. If you set a password, Clerk, our sign-in service, stores it in scrambled form. We never see it.",
  },
  {
    term: "Sign-in with another service",
    detail:
      "If you sign in with an account you have elsewhere, such as Google, Microsoft or Discord, that service sends us your name, email address and profile picture. We use them only to create your EverCent account and sign you in.",
  },
  {
    term: "Your budget",
    detail:
      "What you type in yourself: accounts, categories, transactions, amounts and your pay schedule. We use it to run your budget and nothing else.",
  },
  {
    term: "Sign-in activity",
    detail:
      "Your IP address, your browser and device type, and your approximate location when you sign in. Clerk uses these to keep other people out of your account.",
  },
  {
    term: "Server logs",
    detail:
      "Our hosting service logs each request to the site, including the IP address, the page and the browser. We use these to fix problems and stop abuse.",
  },
  {
    term: "Error and speed reports",
    detail:
      "When something breaks, we get the error, the page, your browser type, an approximate location (such as a city) and your EverCent account number, which is an ID we assign. We also time a sample of page loads. The reports leave out your IP address, email, name and budget.",
  },
  {
    term: "Error recordings",
    detail:
      "If a page breaks, the report can include a recording of the moments around the error: clicks, scrolling and page layout. All text, everything you type and all images are hidden before the recording leaves your browser.",
  },
  {
    term: "Messages to support",
    detail: "Your email address and whatever you write, so we can answer you.",
  },
];

const SERVICES = [
  {
    name: "Clerk",
    role: "Accounts and sign-in. Holds your email address, name, password and sign-in activity.",
    href: "https://clerk.com/legal/privacy",
  },
  {
    name: "Railway",
    role: "Hosting. Runs the site and stores the database, including your budget, in the Netherlands.",
    href: "https://railway.com/legal/privacy",
  },
  {
    name: "Sentry",
    role: "Error and speed reports, stored in the United States.",
    href: "https://sentry.io/privacy/",
  },
  {
    name: "Microsoft",
    role: "Our support mailbox. Holds the emails you send us.",
    href: "https://www.microsoft.com/en-us/privacy/privacystatement",
  },
];

const RETENTION = [
  { term: "Your account and budget", detail: "Until you ask us to delete them." },
  {
    term: "Database backups",
    detail: "Up to 30 days. Deleted data stays in a backup until that backup expires.",
  },
  { term: "Error reports and recordings", detail: "30 days." },
  { term: "Server logs", detail: "Up to 30 days." },
  {
    term: "Support emails",
    detail: "As long as we need them to help you, or until you ask us to delete them.",
  },
];

const RIGHTS = [
  { term: "See it", detail: "Ask what we hold about you and get a copy." },
  { term: "Correct it", detail: "Ask us to fix anything that's wrong." },
  { term: "Take it with you", detail: "Get your budget in a file you can open elsewhere." },
  { term: "Delete it", detail: "Have your account and everything in it removed." },
  {
    term: "Object or limit",
    detail: "Tell us to stop using your data in a particular way.",
  },
];

/** Every section, in order. The contents list and the headings both use it. */
const SECTIONS = {
  collect: { id: "what-we-collect", title: "What we collect and why" },
  dont: { id: "what-we-dont-do", title: "What we don't do" },
  services: { id: "who-handles-it", title: "Who handles it for us" },
  cookies: { id: "cookies", title: "Cookies and browser storage" },
  retention: { id: "how-long-we-keep-it", title: "How long we keep it" },
  deletion: { id: DELETE_DATA_ID, title: "Delete your data" },
  rights: { id: "your-rights", title: "Your rights" },
  security: { id: "security", title: "How we protect it" },
  children: { id: "children", title: "Children" },
  changes: { id: "changes", title: "Changes to this policy" },
  contact: { id: "contact", title: "Contact us" },
} as const;

const FOCUS_RING =
  "rounded-card focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-accent";

const TEXT_LINK = cn(
  FOCUS_RING,
  "font-semibold text-fg-accent underline decoration-border-accent underline-offset-4 transition-colors hover:text-fg-primary",
);

function SupportEmailLink() {
  return (
    <a href={`mailto:${SUPPORT_EMAIL}`} className={cn(TEXT_LINK, "wrap-anywhere")}>
      {SUPPORT_EMAIL}
    </a>
  );
}

/** One part of the policy. The scroll margin keeps its heading clear of the sticky header. */
function Section({
  section,
  children,
}: {
  section: { id: string; title: string };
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
function Terms({ items }: { items: { term: string; detail: ReactNode }[] }) {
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
 * The public privacy policy. The short version borrows the budget table's
 * shape, a label with its answer in a pill on the right, so the questions most
 * people have are settled in one glance; the full policy is below it.
 */
export default function PrivacyPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-surface-app text-fg-primary">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-14 pb-18 sm:px-6 sm:pt-20 lg:px-8 lg:pb-28">
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-20">
          <div>
            <h1 className="text-section font-extrabold">Privacy policy</h1>
            <p className="mt-4.5 max-w-136 text-lede font-medium text-fg-secondary">
              EverCent holds what you tell it about your money. This page explains what we collect,
              what we do with it, and how to get it back or have it deleted.
            </p>
            <p className="mt-4.5 text-body font-medium text-fg-muted">
              In effect from{" "}
              <time dateTime={PRIVACY_EFFECTIVE_DATE.iso}>{PRIVACY_EFFECTIVE_DATE.text}</time>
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
              {SHORT_VERSION.map((item) => (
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
              {Object.values(SECTIONS).map((section) => (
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

          <div className="max-w-176 space-y-14">
            <Section section={SECTIONS.collect}>
              <p>
                EverCent is run by {LEGAL_ENTITY}, a Pennsylvania limited liability company
                (&ldquo;we&rdquo; and &ldquo;us&rdquo; on this page). We collect what the app needs
                to work and to stay secure.
              </p>
              <Terms items={COLLECTED} />
              <p>
                EverCent has no paid plans today, so we collect no payment details. Before that
                changes, we&apos;ll update this page to say who handles payments and what we keep.
              </p>
            </Section>

            <Section section={SECTIONS.dont}>
              <ul className="list-disc space-y-2 pl-5 marker:text-fg-muted">
                <li>
                  We don&apos;t connect to your bank or ask for your bank sign-in. You enter every
                  transaction yourself.
                </li>
                <li>We don&apos;t sell your data, or share it with anyone for advertising.</li>
                <li>
                  We don&apos;t use ad trackers or analytics cookies, and we don&apos;t follow you
                  to other sites. Browser signals such as Do Not Track and Global Privacy Control
                  therefore change nothing here: there&apos;s no tracking to turn off.
                </li>
              </ul>
            </Section>

            <Section section={SECTIONS.services}>
              <p>
                These companies process data for us so EverCent can run. Each one gets only what its
                job needs.
              </p>
              <Terms
                items={SERVICES.map((service) => ({
                  term: service.name,
                  detail: (
                    <>
                      {service.role}{" "}
                      <a href={service.href} className={TEXT_LINK}>
                        {service.name}&apos;s privacy policy
                      </a>
                    </>
                  ),
                }))}
              />
              <p>
                That means your data may be handled in the United States, the Netherlands and other
                countries where these companies work, whose privacy laws may differ from those where
                you live.
              </p>
              <p>
                We would also share data if the law required it, or if needed to protect someone
                from harm or fraud. If EverCent were ever sold or merged, your data would move with
                it, and we&apos;d tell you first.
              </p>
            </Section>

            <Section section={SECTIONS.cookies}>
              <p>
                We use only the cookies that signing in needs. Clerk sets them to keep you signed in
                and to protect the sign-in page from abuse. Some are set before you sign in, so the
                site can tell whether you already are.
              </p>
              <p>
                Your browser also stores a few small things that aren&apos;t cookies: Clerk&apos;s
                sign-in settings and an ID it uses to spot abuse, how wide you&apos;ve made the
                app&apos;s side panels, and a temporary ID that ties an error recording together,
                which goes away when you close the tab.
              </p>
            </Section>

            <Section section={SECTIONS.retention}>
              <Terms items={RETENTION} />
            </Section>

            <Section section={SECTIONS.deletion}>
              <p>To delete your EverCent account and everything in it:</p>
              <ol className="list-decimal space-y-2 pl-5 marker:font-bold marker:text-fg-primary">
                <li>
                  Email <SupportEmailLink /> from the address you use to sign in.
                </li>
                <li>
                  Say that you want your account deleted. You don&apos;t have to give a reason.
                </li>
                <li>
                  We may reply to check that it&apos;s really you. We&apos;ll never ask for your
                  password.
                </li>
              </ol>
              <p>
                We&apos;ll delete your sign-in account and your budget within 30 days and email you
                when it&apos;s done. This can&apos;t be undone, so ask for a copy first if you want
                one. Copies in backups, error reports and server logs expire on the schedule in{" "}
                <a href={`#${SECTIONS.retention.id}`} className={TEXT_LINK}>
                  How long we keep it
                </a>
                .
              </p>
              <p>
                If you signed in with Google, Microsoft or Discord, you can also remove EverCent
                from the connected apps in that account&apos;s settings. That stops the connection,
                but doesn&apos;t delete your EverCent data.
              </p>
            </Section>

            <Section section={SECTIONS.rights}>
              <p>Wherever you live, you can:</p>
              <Terms items={RIGHTS} />
              <p>
                Email <SupportEmailLink /> to do any of these. It&apos;s free, we&apos;ll answer
                within 30 days, and we won&apos;t treat you differently for asking. Someone you
                authorize can ask for you. If we say no, we&apos;ll explain why, and you can reply
                to ask us to look again.
              </p>
              <p>
                If you&apos;re in the European Economic Area or the United Kingdom, the law asks us
                to say why we&apos;re allowed to use your data. We use your account and budget data
                to provide the service you signed up for. We use sign-in activity, logs, and error
                and speed reports because we have a legitimate interest in keeping EverCent secure
                and working. You can also complain to your local data protection authority.
              </p>
            </Section>

            <Section section={SECTIONS.security}>
              <p>
                Data is encrypted on its way between your browser and EverCent, and the database
                can&apos;t be reached from the public internet. No service can promise perfect
                security. If a breach affects your data, we&apos;ll tell you as the law requires.
              </p>
            </Section>

            <Section section={SECTIONS.children}>
              <p>
                EverCent isn&apos;t meant for children under 13, and we don&apos;t knowingly collect
                their data. If you think a child has made an account, email us and we&apos;ll delete
                it.
              </p>
            </Section>

            <Section section={SECTIONS.changes}>
              <p>
                When this policy changes, we&apos;ll post the new version here with a new date. If a
                change makes a real difference to how we use your data, we&apos;ll email everyone
                with an account before it takes effect.
              </p>
            </Section>

            <Section section={SECTIONS.contact}>
              <p>
                Email {LEGAL_ENTITY} at <SupportEmailLink />, or see the{" "}
                <Link href={CONTACT_URL} className={TEXT_LINK}>
                  contact page
                </Link>
                .
              </p>
            </Section>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
