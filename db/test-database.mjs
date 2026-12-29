// The database tests' own database, so they never touch the one you develop
// with: "evercent" becomes "evercent_test", on the same server.
//
// Used by vitest.config.mts. The default export runs once before the
// *.db.test.ts files: it creates the test database if it's missing and applies
// any new migrations to it.

import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

/** @param {string} databaseUrl */
export function testDatabaseUrl(databaseUrl) {
  const url = new URL(databaseUrl);
  if (!url.pathname.endsWith("_test")) url.pathname += "_test";
  return url.toString();
}

/** @param {{ config: { env: Record<string, string | undefined> } }} project */
export default function setup({ config }) {
  if (!config.env.DATABASE_URL) return; // The tests skip themselves.

  for (const script of ["ensure-database.mjs", "migrate.mjs"]) {
    execFileSync(process.execPath, [join(here, script)], {
      env: { ...process.env, ...config.env },
      stdio: ["ignore", "ignore", "inherit"],
    });
  }
}
