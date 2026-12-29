import Link from "next/link";
import { EverCentLockup } from "@/components/brand/evercent-logo";
import { SIGN_IN_URL, SIGN_UP_URL } from "@/lib/auth/routes";
import { PRIVACY_URL, TERMS_URL } from "@/lib/legal";
import { CONTACT_URL } from "@/lib/support";

const FOOTER_LINKS = [
  { href: PRIVACY_URL, label: "Privacy" },
  { href: TERMS_URL, label: "Terms" },
  { href: CONTACT_URL, label: "Contact" },
  { href: SIGN_IN_URL, label: "Log in" },
  { href: SIGN_UP_URL, label: "Create account" },
];

/** The footer of every public page. */
export function SiteFooter() {
  return (
    <footer className="border-t border-border-rule">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-4 px-4 py-8 sm:px-6 lg:px-8">
        <div>
          <EverCentLockup size="sm" />
          <p className="mt-2.5 text-[0.875rem] font-medium text-fg-muted">
            © {new Date().getFullYear()} EverCent
          </p>
        </div>
        <nav
          aria-label="Footer"
          className="flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem] font-semibold"
        >
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex min-h-6 items-center rounded-card text-fg-secondary hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-accent"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
