import type { Metadata } from "next";
import Link from "next/link";
import {
  LegalPage,
  LegalSection,
  SupportEmailLink,
  TermList,
  TEXT_LINK,
} from "@/features/legal/legal-page";
import {
  DELETE_DATA_ID,
  LEGAL_ENTITY,
  PRIVACY_URL,
  REFUNDS_ID,
  TERMS_EFFECTIVE_DATE,
} from "@/lib/legal";
import { CONTACT_URL } from "@/lib/support";

export const metadata: Metadata = {
  title: "Terms of Service | EverCent",
  description:
    "The rules for using EverCent: your account, plans and refunds, your data, and what we're each responsible for.",
};

/*
 * People agree to this page when they create an account, so it has to match
 * what EverCent does. README "Terms of Service" lists which changes elsewhere
 * mean changing it.
 */

/** The questions people come with, answered before the full terms. */
const SHORT_VERSION = [
  { question: "Is EverCent free today?", answer: "Yes" },
  { question: "Does EverCent give financial advice?", answer: "No" },
  { question: "Is your budget data yours?", answer: "Yes" },
  { question: "Can you leave whenever you like?", answer: "Yes" },
  { question: "Will paid plans have partial refunds?", answer: "No" },
];

const PAID_PLANS = [
  {
    term: "Two plans",
    detail:
      "Budget covers budgeting. Full adds EverCent's automation and planning features. Each can be paid monthly or annually, and the price is shown before you pay.",
  },
  {
    term: "Free trial",
    detail:
      "New accounts get 60 days of the Full plan without giving a card. If you haven't added a way to pay by the end, the trial stops and you aren't charged.",
  },
  {
    term: "Renewal",
    detail:
      "A paid plan renews by itself at the end of each month or year, using the payment method you gave, until you cancel.",
  },
  {
    term: "Taxes",
    detail: "Sales tax is added where the law requires us to collect it.",
  },
  {
    term: "Price changes",
    detail:
      "We'll email you at least 30 days before a new price applies to you. It starts at your next renewal, so you can cancel first.",
  },
];

/** Every section, in order. The contents list and the headings both use it. */
const SECTIONS = {
  about: { id: "about-these-terms", title: "About these terms" },
  service: { id: "what-evercent-is", title: "What EverCent is" },
  account: { id: "your-account", title: "Your account" },
  billing: { id: "plans-and-billing", title: "Plans and billing" },
  refunds: { id: REFUNDS_ID, title: "Cancellation and refunds" },
  failedPayments: { id: "failed-payments", title: "Failed payments" },
  data: { id: "your-data", title: "Your data" },
  use: { id: "acceptable-use", title: "Acceptable use" },
  liability: { id: "availability-and-liability", title: "Availability and liability" },
  ending: { id: "ending-accounts", title: "Ending accounts" },
  changes: { id: "changes", title: "Changes to these terms" },
  disputes: { id: "disputes", title: "Law and disputes" },
  contact: { id: "contact", title: "Contact us" },
} as const;

/** The public Terms of Service. */
export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      intro="These are the rules for using EverCent: what you can expect from us, what we ask of you, and how paid plans will work."
      effectiveDate={TERMS_EFFECTIVE_DATE}
      shortVersion={SHORT_VERSION}
      sections={Object.values(SECTIONS)}
    >
      <LegalSection section={SECTIONS.about}>
        <p>
          These terms are an agreement between you and {LEGAL_ENTITY}, a Pennsylvania limited
          liability company (&ldquo;we&rdquo; and &ldquo;us&rdquo; on this page). You agree to them
          when you create an account. If you don&apos;t agree, please don&apos;t use EverCent.
        </p>
      </LegalSection>

      <LegalSection section={SECTIONS.service}>
        <p>
          EverCent is a budgeting tool. You enter your accounts, bills and transactions yourself,
          and it helps you plan them around your pay schedule. It doesn&apos;t connect to your bank,
          hold your money or pay your bills.
        </p>
        <p>
          <strong className="font-bold text-fg-primary">
            EverCent doesn&apos;t give financial, tax or investment advice.
          </strong>{" "}
          What it shows is arithmetic on the numbers you typed in. Check anything important against
          your bank&apos;s records, and talk to a qualified professional before a big decision.
        </p>
      </LegalSection>

      <LegalSection section={SECTIONS.account}>
        <ul className="list-disc space-y-2 pl-5 marker:text-fg-muted">
          <li>Each account is for one person. Please don&apos;t share yours.</li>
          <li>Use an email address that&apos;s yours and that you check. We send notices there.</li>
          <li>
            Keep your sign-in details to yourself. You&apos;re responsible for what happens in your
            account.
          </li>
          <li>
            If you think someone else got in, email <SupportEmailLink /> right away.
          </li>
        </ul>
      </LegalSection>

      <LegalSection section={SECTIONS.billing}>
        <p>
          <strong className="font-bold text-fg-primary">
            EverCent is free today, and there are no paid plans yet.
          </strong>{" "}
          We&apos;ll email everyone with an account before they start. You&apos;ll never be charged
          unless you choose a plan and give a payment method.
        </p>
        <p>Once paid plans start, this is how they&apos;ll work:</p>
        <TermList items={PAID_PLANS} />
      </LegalSection>

      <LegalSection section={SECTIONS.refunds}>
        <p>These rules apply once paid plans start.</p>
        <ul className="list-disc space-y-2 pl-5 marker:text-fg-muted">
          <li>You can cancel at any time, and you won&apos;t be charged again.</li>
          <li>
            You keep your plan until the end of the month or year you&apos;ve already paid for.
          </li>
          <li>
            We don&apos;t give refunds for part of a month or year, except where the law requires
            it.
          </li>
          <li>
            If you were charged by mistake, email <SupportEmailLink /> and we&apos;ll put it right.
          </li>
        </ul>
      </LegalSection>

      <LegalSection section={SECTIONS.failedPayments}>
        <p>
          If a renewal payment fails, we&apos;ll tell you and try it again. You keep your access for
          7 days while you sort it out. After that, access is restricted until you start a plan
          again. We don&apos;t delete your budget because a payment failed.
        </p>
      </LegalSection>

      <LegalSection section={SECTIONS.data}>
        <p>
          What you enter in EverCent belongs to you. You let us store and process it so that we can
          run EverCent for you, and for nothing else. The{" "}
          <Link href={PRIVACY_URL} className={TEXT_LINK}>
            privacy policy
          </Link>{" "}
          explains what we collect and who handles it.
        </p>
        <p>
          To get a copy of your budget, email <SupportEmailLink />. To have it deleted, follow the
          steps in{" "}
          <Link href={`${PRIVACY_URL}#${DELETE_DATA_ID}`} className={TEXT_LINK}>
            Delete your data
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection section={SECTIONS.use}>
        <p>Please don&apos;t:</p>
        <ul className="list-disc space-y-2 pl-5 marker:text-fg-muted">
          <li>use EverCent for anything illegal, or to harm or deceive someone</li>
          <li>try to get into another person&apos;s account or data</li>
          <li>attack, overload or get around the security of the site</li>
          <li>collect data from the site with bots or scrapers</li>
          <li>copy, resell or rent out EverCent itself</li>
        </ul>
        <p>
          If you find a security problem, tell us at <SupportEmailLink /> before telling anyone
          else, so we can fix it.
        </p>
      </LegalSection>

      <LegalSection section={SECTIONS.liability}>
        <p>
          We work to keep EverCent running and correct, but we can&apos;t promise that it will
          always be available or free of mistakes. We provide it &ldquo;as is&rdquo; and &ldquo;as
          available&rdquo;. As far as the law allows, we make no warranties about it, including
          implied warranties of merchantability, fitness for a particular purpose and
          non-infringement.
        </p>
        <p>
          As far as the law allows, we aren&apos;t liable for indirect or knock-on losses, such as
          bank fees, late fees, lost profits or lost data. Our total liability for everything
          related to EverCent is limited to what you paid us in the 12 months before the problem, or
          $100, whichever is more.
        </p>
        <p>
          Some places don&apos;t allow limits like these, so parts of this section may not apply to
          you. Nothing here takes away rights that the law says you can&apos;t give up.
        </p>
      </LegalSection>

      <LegalSection section={SECTIONS.ending}>
        <p>
          You can stop using EverCent whenever you like, and have your account deleted by following{" "}
          <Link href={`${PRIVACY_URL}#${DELETE_DATA_ID}`} className={TEXT_LINK}>
            these steps
          </Link>
          .
        </p>
        <p>
          We can suspend or close an account that breaks these terms or puts other people or the
          site at risk. Where we can, we&apos;ll email you first and give you a chance to fix the
          problem.
        </p>
        <p>
          If we ever shut EverCent down, we&apos;ll email you ahead of time so you can get a copy of
          your budget.
        </p>
      </LegalSection>

      <LegalSection section={SECTIONS.changes}>
        <p>
          When these terms change, we&apos;ll post the new version here with a new date. If a change
          makes a real difference to you, we&apos;ll email everyone with an account before it takes
          effect. If you keep using EverCent after that, you agree to the new terms. If you
          don&apos;t agree, you can close your account.
        </p>
      </LegalSection>

      <LegalSection section={SECTIONS.disputes}>
        <p>
          If something goes wrong, email <SupportEmailLink /> first. Most problems can be settled
          that way.
        </p>
        <p>
          These terms follow the laws of Pennsylvania, without regard to its conflict-of-law rules.
          Any dispute we can&apos;t settle together goes to the state or federal courts in
          Pennsylvania, unless the law where you live gives you the right to use your own courts.
        </p>
        <p>
          If a court finds that part of these terms can&apos;t be enforced, the rest still applies.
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
