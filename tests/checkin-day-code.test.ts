import { describe, expect, test } from "bun:test";
import {
  dayCode,
  issueTicket,
  verifyDayCode,
  verifyTicket,
  TICKET_TTL_MS,
} from "../src/lib/checkin/rotating-code";
import { signWindowOpen } from "../src/lib/checkin/run-dates";
import { authorizeSelfCheckin } from "../src/lib/checkin/handlers.server";

const SECRET = "test-secret-value";
// Sat Dec 5 2026 (EST, UTC-5)
const at = (iso: string) => new Date(iso);
const DEC5_0650 = at("2026-12-05T11:50:00Z");
const DEC5_0559 = at("2026-12-05T10:59:00Z");
const DEC5_1000 = at("2026-12-05T15:00:00Z");
const DEC5_0931 = at("2026-12-05T14:31:00Z");

describe("trailhead sign day code", () => {
  test("is sixteen readable characters and stable for a date", async () => {
    const a = await dayCode(SECRET, "2026-12-05");
    expect(a).toMatch(/^[A-Z2-9]{16}$/);
    expect(await dayCode(SECRET, "2026-12-05")).toBe(a);
  });

  test("verifies only for its own date", async () => {
    const code = await dayCode(SECRET, "2026-12-05");
    expect(await verifyDayCode(SECRET, code, "2026-12-05")).toBe(true);
    expect(await verifyDayCode(SECRET, code.toLowerCase(), "2026-12-05")).toBe(true);
    expect(await verifyDayCode(SECRET, code, "2026-12-12")).toBe(false);
    expect(await verifyDayCode(SECRET, code, "2026-11-28")).toBe(false);
  });

  test("another secret or junk never verifies", async () => {
    const other = await dayCode("someone-elses-secret", "2026-12-05");
    expect(await verifyDayCode(SECRET, other, "2026-12-05")).toBe(false);
    expect(await verifyDayCode(SECRET, "", "2026-12-05")).toBe(false);
    expect(await verifyDayCode(SECRET, "AAAA", "2026-12-05")).toBe(false);
  });

  test("the sign window is 06:00 to 10:00 New York time on the run date only", () => {
    expect(signWindowOpen("2026-12-05", DEC5_0650)).toBe(true);
    expect(signWindowOpen("2026-12-05", DEC5_0559)).toBe(false);
    expect(signWindowOpen("2026-12-05", DEC5_1000)).toBe(false);
    expect(signWindowOpen("2026-12-12", DEC5_0650)).toBe(false);
    // Summer (EDT, UTC-4): 06:30 local is 10:30Z
    expect(signWindowOpen("2026-06-06", at("2026-06-06T10:30:00Z"))).toBe(true);
    expect(signWindowOpen("2026-06-06", at("2026-06-06T09:30:00Z"))).toBe(false);
  });

  test("cancelled Saturdays never open", () => {
    expect(signWindowOpen("2026-11-21", at("2026-11-21T12:00:00Z"))).toBe(false);
  });
});

describe("authorizeSelfCheckin", () => {
  test("an overlong credential is refused, never cut down", async () => {
    const code = await dayCode(SECRET, "2026-12-05");
    expect(
      await authorizeSelfCheckin(SECRET, { dayCode: `${code}${"x".repeat(40)}` }, DEC5_0650),
    ).toEqual({
      ok: false,
      reason: "invalid",
      status: 400,
    });
  });

  test("accepts the sign code on its date inside the window", async () => {
    const code = await dayCode(SECRET, "2026-12-05");
    expect(await authorizeSelfCheckin(SECRET, { dayCode: code }, DEC5_0650)).toEqual({
      ok: true,
      localDate: "2026-12-05",
      mode: "d",
    });
  });

  test("refuses last week's sign", async () => {
    const old = await dayCode(SECRET, "2026-11-28");
    const result = await authorizeSelfCheckin(SECRET, { dayCode: old }, DEC5_0650);
    expect(result).toEqual({ ok: false, reason: "expired", status: 403 });
  });

  test("refuses the right sign outside the window", async () => {
    const code = await dayCode(SECRET, "2026-12-05");
    expect(await authorizeSelfCheckin(SECRET, { dayCode: code }, DEC5_0559)).toMatchObject({
      ok: false,
      reason: "outside-window",
    });
    expect(await authorizeSelfCheckin(SECRET, { dayCode: code }, DEC5_1000)).toMatchObject({
      ok: false,
      reason: "outside-window",
    });
  });

  test("refuses on a day with no run", async () => {
    const code = await dayCode(SECRET, "2026-12-03");
    expect(
      await authorizeSelfCheckin(SECRET, { dayCode: code }, at("2026-12-03T12:00:00Z")),
    ).toMatchObject({
      ok: false,
      reason: "not-run-day",
    });
  });

  test("a sign ticket from 9:50 still works at 10:05 but not after 20 minutes", async () => {
    const issuedAt = at("2026-12-05T14:50:00Z");
    const ticket = await issueTicket(SECRET, "2026-12-05", "d", issuedAt.getTime());
    expect(
      await authorizeSelfCheckin(SECRET, { ticket }, at("2026-12-05T15:05:00Z")),
    ).toMatchObject({ ok: true });
    expect(
      await authorizeSelfCheckin(SECRET, { ticket }, at("2026-12-05T15:11:00Z")),
    ).toMatchObject({ ok: false });
  });

  test("a ticket is bound to its run date", async () => {
    const ticket = await issueTicket(SECRET, "2026-11-28", "d", DEC5_0931.getTime());
    expect(await authorizeSelfCheckin(SECRET, { ticket }, DEC5_0931)).toMatchObject({ ok: false });
  });

  test("tampered tickets fail", async () => {
    const ticket = await issueTicket(SECRET, "2026-12-05", "r", DEC5_0650.getTime());
    expect(await verifyTicket(SECRET, ticket, DEC5_0650.getTime())).toEqual({
      localDate: "2026-12-05",
      mode: "r",
    });
    expect(
      await verifyTicket(SECRET, ticket.replace(".r.", ".d."), DEC5_0650.getTime()),
    ).toBeNull();
    expect(await verifyTicket(SECRET, ticket, DEC5_0650.getTime() + TICKET_TTL_MS + 1)).toBeNull();
  });

  test("no credentials is refused", async () => {
    expect(await authorizeSelfCheckin(SECRET, {}, DEC5_0650)).toMatchObject({
      ok: false,
      reason: "expired",
    });
  });
});
