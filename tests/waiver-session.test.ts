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
