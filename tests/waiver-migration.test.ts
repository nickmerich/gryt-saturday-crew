import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const sql = (path: string) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const expand = sql("supabase/migrations/20261229190000_expand_waiver_seasons.sql").split("-- Rollback")[0];

test("the expand migration preserves guardian validation and the insert policy's field checks", () => {
  const guardian = sql("drizzle/migrations/0004_waiver_guardian_for_minors.sql");
  const policy = sql("supabase/migrations/20260626074618_94fdcf21-a15c-4462-a94e-f8418870d7f1.sql");
  expect(expand).toContain(guardian.slice(guardian.indexOf("CREATE OR REPLACE"), guardian.indexOf("IF NEW.season")));
  expect(expand).toContain(policy.slice(policy.indexOf("AND length"), policy.indexOf("REVOKE")));
  expect(expand).not.toMatch(/\b(GRANT|REVOKE|UPDATE|DELETE|DROP)\b/i);
});

test("the trigger and insert policy allow the same exact two season/version pairs", () => {
  const pairs = [...expand.matchAll(/(?:NEW\.)?season = (\d+) AND (?:NEW\.)?waiver_version = '([^']+)'/g)];
  const allowed = [["2026", "gryt-run-club-2026-v1"], ["2027", "gryt-run-club-2027-v1"]];
  expect(pairs.map((m) => m.slice(1))).toEqual([...allowed, ...allowed]);
  expect(expand).toContain("ALTER COLUMN season SET DEFAULT 2027");
  expect(expand).toContain("ALTER COLUMN waiver_version SET DEFAULT 'gryt-run-club-2027-v1'");
});
