import { expect, test } from "bun:test";
import { currentSessionWaiver } from "../src/lib/signup-session.server";
import { ACTIVE_WAIVER } from "../src/lib/waiver-season";

test("a returning session must link the current release, not just a recent date", async () => {
  const lookup = async (id: string) => ({
    season: id === "old" ? 2026 : ACTIVE_WAIVER.season,
    signed_on: "2026-12-30",
  });
  expect(await currentSessionWaiver("old", lookup)).toBeNull();
  expect(await currentSessionWaiver("new", lookup)).toEqual({ signedOn: "2026-12-30" });
});

test("no linked id means no signature lookup", async () => {
  let calls = 0;
  expect(await currentSessionWaiver(null, async () => { calls++; return null; })).toBeNull();
  expect(calls).toBe(0);
});

test("a missing or unreadable signature returns no badge without throwing away the session", async () => {
  expect(await currentSessionWaiver("gone", async () => null)).toBeNull();
  expect(await currentSessionWaiver("unavailable", async () => { throw new Error("offline"); })).toBeNull();
});

test("January RSVP reusing December's session keeps prefill but not the old waiver badge", () => {
  const child = Bun.spawnSync([process.execPath, "tests/fixtures/waiver-returning-rsvp.ts"]);
  if (child.exitCode !== 0) throw new Error(child.stderr.toString());
  const { body, summary, session, reads, emails } = JSON.parse(child.stdout.toString());
  expect(body).toEqual({ success: true, confirmationSent: true });
  expect(emails).toHaveLength(2);
  expect(JSON.stringify(emails)).not.toContain("waiver");
  expect(session).toMatchObject({ rsvp_id: "jan-rsvp", waiver_id: "prior", waiver_signed_on: "2026-12-26" });
  expect(reads).toContain("waiver_signatures");
  expect(summary).toMatchObject({
    name: "Sample Runner",
    contact: "new@example.invalid",
    eventLabel: "Jan 2, 2027",
    waiver: null,
  });
});
