import type { Metadata } from "next";
import Link from "next/link";
import {
  LegalPage,
  LegalSection,
  SupportEmailLink,
  TermList,
  TEXT_LINK,
} from "@/features/legal/legal-page";
import { DELETE_DATA_ID, LEGAL_ENTITY, PRIVACY_EFFECTIVE_DATE } from "@/lib/legal";
import { CONTACT_URL } from "@/lib/support";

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
      "Your email address, your name if you give one, when you created your account and last used it, and when you agreed to our terms. If you set a password, Clerk, our sign-in service, stores it in scrambled form. We never see it.",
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
    role: "Hosting. Runs the site and stores the database, including your budget, in the United States.",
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
  changes: { id: "changes", title: "Changes to this policy" },
  contact: { id: "contact", title: "Contact us" },
} as const;

/** The public privacy policy. */
export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      intro="EverCent holds what you tell it about your money. This page explains what we collect, what we do with it, and how to get it back or have it deleted."
      effectiveDate={PRIVACY_EFFECTIVE_DATE}
      shortVersion={SHORT_VERSION}
      sections={Object.values(SECTIONS)}
    >
      <LegalSection section={SECTIONS.collect}>
        <p>
          EverCent is run by {LEGAL_ENTITY}, a Pennsylvania limited liability company
          (&ldquo;we&rdquo; and &ldquo;us&rdquo; on this page). We collect what the app needs to
          work and to stay secure.
        </p>
        <TermList items={COLLECTED} />
        <p>
          EverCent has no paid plans today, so we collect no payment details. Before that changes,
          we&apos;ll update this page to say who handles payments and what we keep.
        </p>
      </LegalSection>

      <LegalSection section={SECTIONS.dont}>
        <ul className="list-disc space-y-2 pl-5 marker:text-fg-muted">
          <li>
            We don&apos;t connect to your bank or ask for your bank sign-in. You enter every
            transaction yourself.
          </li>
          <li>We don&apos;t sell your data, or share it with anyone for advertising.</li>
          <li>
            We don&apos;t use ad trackers or analytics cookies, and we don&apos;t follow you to
            other sites. Browser signals such as Do Not Track and Global Privacy Control therefore
            change nothing here: there&apos;s no tracking to turn off.
          </li>
        </ul>
      </LegalSection>

      <LegalSection section={SECTIONS.services}>
        <p>
          These companies process data for us so EverCent can run. Each one gets only what its job
          needs.
        </p>
        <TermList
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
          That means your data is handled in the United States, and may be handled in other
          countries where these companies work. Their privacy laws may differ from those where you
          live.
        </p>
        <p>
          We would also share data if the law required it, or if needed to protect someone from harm
          or fraud. If EverCent were ever sold or merged, your data would move with it, and
          we&apos;d tell you first.
        </p>
      </LegalSection>

      <LegalSection section={SECTIONS.cookies}>
        <p>
          We use only the cookies that signing in needs. Clerk sets them to keep you signed in and
          to protect the sign-in page from abuse. Some are set before you sign in, so the site can
          tell whether you already are.
        </p>
        <p>
          Your browser also stores a few small things that aren&apos;t cookies: Clerk&apos;s sign-in
          settings and an ID it uses to spot abuse, how wide you&apos;ve made the app&apos;s side
          panels, and a temporary ID that ties an error recording together, which goes away when you
          close the tab.
        </p>
      </LegalSection>

      <LegalSection section={SECTIONS.retention}>
        <TermList items={RETENTION} />
      </LegalSection>

      <LegalSection section={SECTIONS.deletion}>
        <p>To delete your EverCent account and everything in it:</p>
        <ol className="list-decimal space-y-2 pl-5 marker:font-bold marker:text-fg-primary">
          <li>
            Email <SupportEmailLink /> from the address you use to sign in.
          </li>
          <li>Say that you want your account deleted. You don&apos;t have to give a reason.</li>
          <li>
            We may reply to check that it&apos;s really you. We&apos;ll never ask for your password.
          </li>
        </ol>
        <p>
          We&apos;ll delete your sign-in account and your budget within 30 days and email you when
          it&apos;s done. This can&apos;t be undone, so ask for a copy first if you want one. Copies
          in backups, error reports and server logs expire on the schedule in{" "}
          <a href={`#${SECTIONS.retention.id}`} className={TEXT_LINK}>
            How long we keep it
          </a>
          .
        </p>
        <p>
          If you signed in with Google, Microsoft or Discord, you can also remove EverCent from the
          connected apps in that account&apos;s settings. That stops the connection, but
          doesn&apos;t delete your EverCent data.
        </p>
      </LegalSection>

      <LegalSection section={SECTIONS.rights}>
        <p>Wherever you live, you can:</p>
        <TermList items={RIGHTS} />
        <p>
          Email <SupportEmailLink /> to do any of these. It&apos;s free, we&apos;ll answer within 30
          days, and we won&apos;t treat you differently for asking. Someone you authorize can ask
          for you. If we say no, we&apos;ll explain why, and you can reply to ask us to look again.
        </p>
        <p>
          If you&apos;re in the European Economic Area or the United Kingdom, the law asks us to say
          why we&apos;re allowed to use your data. We use your account and budget data to provide
          the service you signed up for. We use sign-in activity, logs, and error and speed reports
          because we have a legitimate interest in keeping EverCent secure and working. You can also
          complain to your local data protection authority.
        </p>
      </LegalSection>

      <LegalSection section={SECTIONS.security}>
        <p>
          Data is encrypted on its way between your browser and EverCent, and the database
          can&apos;t be reached from the public internet. No service can promise perfect security.
          If a breach affects your data, we&apos;ll tell you as the law requires.
        </p>
      </LegalSection>

      <LegalSection section={SECTIONS.changes}>
        <p>
          When this policy changes, we&apos;ll post the new version here with a new date. If a
          change makes a real difference to how we use your data, we&apos;ll email everyone with an
          account before it takes effect.
        </p>
      </LegalSection>

      <LegalSection section={SECTIONS.contact}>
        <p>
          Email {LEGAL_ENTITY} at <SupportEmailLink />, or see the{" "}
          <Link href={CONTACT_URL} className={TEXT_LINK}>
            contact page
          </Link>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
