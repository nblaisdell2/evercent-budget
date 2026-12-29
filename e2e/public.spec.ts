import { setupClerkTestingToken } from "@clerk/testing/playwright";
import { expect, test } from "@playwright/test";

/** Pages anyone can see, signed in or not. */

test("the landing page explains EverCent and offers both ways in", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Six months ahead on every bill.",
  );
  // The hero and the closing call to action both offer it.
  const createLinks = page.getByRole("link", { name: "Create your budget" });
  await expect(createLinks).toHaveCount(2);
  for (const link of await createLinks.all()) {
    await expect(link).toHaveAttribute("href", "/sign-up");
  }
  const account = page.getByRole("navigation", { name: "Account" });
  await expect(account.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/sign-in");
});

test("the footer's Contact link opens the contact page", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Footer" })
    .getByRole("link", { name: "Contact" })
    .click();
  await expect(page).toHaveURL("/contact");
  await expect(page.getByRole("heading", { level: 1, name: "Contact support" })).toBeVisible();
});

test("signed-out visitors can email support from the contact page", async ({ page }) => {
  await page.goto("/contact");
  // Still on the contact page, not sent to log in.
  await expect(page).toHaveURL("/contact");
  await expect(page.getByRole("link", { name: "support@evercent.net" })).toHaveAttribute(
    "href",
    "mailto:support@evercent.net",
  );
});

test("the footer's Privacy link opens the privacy policy without signing in", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Footer" })
    .getByRole("link", { name: "Privacy" })
    .click();
  await expect(page).toHaveURL("/privacy");
  await expect(page.getByRole("heading", { level: 1, name: "Privacy policy" })).toBeVisible();
});

// Outside services are given this exact address, so it has to keep working.
test("/privacy#delete-your-data shows how to have your data deleted", async ({ page }) => {
  await page.goto("/privacy#delete-your-data");
  const section = page.getByRole("region", { name: "Delete your data" });
  await expect(section).toHaveAttribute("id", "delete-your-data");
  await expect(section.getByRole("heading", { name: "Delete your data" })).toBeInViewport();
  await expect(section.getByRole("link", { name: "support@evercent.net" })).toHaveAttribute(
    "href",
    "mailto:support@evercent.net",
  );
});

test("the footer's Terms link opens the Terms of Service without signing in", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Footer" })
    .getByRole("link", { name: "Terms" })
    .click();
  await expect(page).toHaveURL("/terms");
  await expect(page.getByRole("heading", { level: 1, name: "Terms of Service" })).toBeVisible();
});

// The refund policy address for Stripe, so it has to keep working.
test("/terms#refunds shows the refund rules", async ({ page }) => {
  await page.goto("/terms#refunds");
  const section = page.getByRole("region", { name: "Cancellation and refunds" });
  await expect(section).toHaveAttribute("id", "refunds");
  await expect(section.getByRole("heading", { name: "Cancellation and refunds" })).toBeInViewport();
  await expect(section).toContainText("We don't give refunds for part of a month or year");
});

test("the health check reports the database and sign-in are working", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.ok()).toBe(true);
  expect(await response.json()).toMatchObject({ status: "ok", db: "up", auth: "configured" });
});

test("signed-out visitors to the budget are sent to log in, then back", async ({ page }) => {
  await page.goto("/budget");
  await expect(page).toHaveURL(/\/sign-in\?redirect_url=.*%2Fbudget/);
});

test("the log-in page shows EverCent's sign-in card", async ({ page }) => {
  await setupClerkTestingToken({ page });
  await page.goto("/sign-in");
  await expect(page.getByRole("heading", { name: "Log in to EverCent" })).toBeVisible();
});

test("the log-in card links to the privacy policy", async ({ page }) => {
  await setupClerkTestingToken({ page });
  await page.goto("/sign-in");
  await expect(page.getByRole("link", { name: "Privacy" })).toHaveAttribute("href", /\/privacy$/);
});

test("the log-in card links to the Terms of Service", async ({ page }) => {
  await setupClerkTestingToken({ page });
  await page.goto("/sign-in");
  await expect(page.getByRole("link", { name: "Terms" })).toHaveAttribute("href", /\/terms$/);
});
