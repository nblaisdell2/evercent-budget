import { Show, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { Suspense } from "react";
import { EverCentLockup } from "@/components/brand/evercent-logo";
import { buttonStyles } from "@/components/ui/button";
import { APP_HOME, SIGN_IN_URL, SIGN_UP_URL } from "@/lib/auth/routes";

/**
 * The landing page header. Signed out, it offers Log in and Create account;
 * signed in, it skips straight to the budget. `<Show>` decides on the server,
 * so the right buttons are in the first HTML and nothing swaps after load.
 *
 * On the narrowest phones the logo drops to its mark, so the buttons keep to
 * one line. That's a container query because its rem follows --ui-scale; a
 * viewport breakpoint's doesn't.
 */
export function SiteHeader() {
  return (
    <header className="@container sticky top-0 z-40 border-b border-border-rule bg-surface-app/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="EverCent home"
          className="rounded-card focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-accent"
        >
          <EverCentLockup size="md" wordmarkClassName="@max-[24.25rem]:hidden" />
        </Link>

        <nav
          aria-label="Account"
          className="flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-3"
        >
          <Suspense fallback={<span className="h-control w-40" />}>
            <Show when="signed-out">
              <Link href={SIGN_IN_URL} className={buttonStyles({ variant: "tinted", size: "nav" })}>
                Log in
              </Link>
              <Link
                href={SIGN_UP_URL}
                className={buttonStyles({ variant: "primary", size: "nav" })}
              >
                Create account
              </Link>
            </Show>
            <Show when="signed-in">
              <Link href={APP_HOME} className={buttonStyles({ variant: "primary", size: "nav" })}>
                Open budget
              </Link>
              <UserButton />
            </Show>
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
