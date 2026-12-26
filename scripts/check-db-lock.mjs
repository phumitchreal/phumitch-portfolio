/**
 * scripts/check-db-lock.mjs — proves that a visitor without a login cannot write to the database.
 *
 *   pnpm check:db
 *
 * Uses only the public key. Writes are aimed at a row that does not exist, so no data can change
 * even when the database is still open. Exit code 1 means it is open.
 */
import fs from "node:fs";

const env = { ...process.env };
const envFile = new URL("../.env.local", import.meta.url);
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
    if (m) env[m[1]] ??= m[2].replace(/^["']|["']$/g, "");
  }
}
const url = env.PUBLIC_SUPABASE_URL;
const key = env.PUBLIC_SUPABASE_KEY;
if (!url || !key) {
  console.error("PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_KEY are needed (.env.local)");
  process.exit(1);
}

const NOBODY = "00000000-0000-0000-0000-000000000000";
const call = (path, method = "GET", body) =>
  fetch(`${url}/rest/v1/${path}`, {
    method,
    headers: { apikey: key, "content-type": "application/json" },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });

const refused = (status) => status === 401 || status === 403;
const checks = [
  ["visitors can read projects", "portfolio_projects?select=id&limit=1", "GET", undefined, (s) => s === 200],
  ["visitors can read the profile", "portfolio_profile?select=id&limit=1", "GET", undefined, (s) => s === 200],
  // 404: the old table has been dropped, which is fine too.
  ["old admin table is unreadable", "portfolio_admins?select=id&limit=1", "GET", undefined, (s) => refused(s) || s === 404],
  ["visitors cannot edit projects", `portfolio_projects?id=eq.${NOBODY}`, "PATCH", { year: "2026" }, refused],
  ["visitors cannot delete projects", `portfolio_projects?id=eq.${NOBODY}`, "DELETE", undefined, refused],
  ["visitors cannot edit the profile", "portfolio_profile?id=eq.no-such-row", "PATCH", { updated_at: new Date().toISOString() }, refused],
];

const results = await Promise.all(
  checks.map(async ([label, path, method, body, ok]) => {
    try {
      const { status } = await call(path, method, body);
      return [ok(status), label, `status ${status}`];
    } catch (err) {
      return [false, label, err instanceof Error ? err.message : String(err)];
    }
  })
);
for (const [ok, label, detail] of results) console.log(`  ${ok ? "ok  " : "FAIL"} ${label}  (${detail})`);
if (results.some(([ok]) => !ok)) {
  console.log("\nNot locked yet: run supabase/1-lock.sql in the Supabase SQL Editor.");
  process.exitCode = 1;
}
