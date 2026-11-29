import { describe, expect, test } from "bun:test";
import {
  adminDefaultRunDate,
  checkAdminReadDate,
  checkAdminWriteDate,
  parseRunDate,
  recentRunDates,
} from "../src/lib/checkin/run-dates";

const at = (iso: string) => new Date(iso);

describe("run date parsing", () => {
  test("only real Saturdays", () => {
    expect(parseRunDate("2026-12-05")).toBe("2026-12-05");
    expect(parseRunDate("2026-12-04")).toBeNull(); // Friday
    expect(parseRunDate("2026-02-30")).toBeNull();
    expect(parseRunDate("2026-12-5")).toBeNull();
    expect(parseRunDate(20261205)).toBeNull();
  });
});

describe("owner default run date", () => {
  test("stays on Saturday after 08:30 instead of jumping to next week (EST)", () => {
    expect(adminDefaultRunDate(at("2026-12-05T13:29:00Z"))).toBe("2026-12-05"); // 08:29
    expect(adminDefaultRunDate(at("2026-12-05T13:30:00Z"))).toBe("2026-12-05"); // 08:30 exactly
    expect(adminDefaultRunDate(at("2026-12-05T20:00:00Z"))).toBe("2026-12-05"); // 3 PM
    expect(adminDefaultRunDate(at("2026-12-06T05:30:00Z"))).toBe("2026-12-12"); // Sunday 00:30
  });

  test("same in summer time (EDT)", () => {
    expect(adminDefaultRunDate(at("2026-06-06T12:30:00Z"))).toBe("2026-06-06"); // 08:30 EDT
    expect(adminDefaultRunDate(at("2026-06-06T23:00:00Z"))).toBe("2026-06-06"); // 7 PM EDT
  });

  test("midweek opens on the coming Saturday; cancelled Saturdays are skipped", () => {
    expect(adminDefaultRunDate(at("2026-12-02T15:00:00Z"))).toBe("2026-12-05");
    expect(adminDefaultRunDate(at("2026-11-21T13:00:00Z"))).toBe("2026-11-28");
  });

  test("recent dates go back week by week", () => {
    expect(recentRunDates(3, at("2026-12-05T15:00:00Z"))).toEqual([
      "2026-12-05",
      "2026-11-28",
      "2026-11-21",
    ]);
  });
});

describe("late paper entry", () => {
  const nineFifteen = at("2026-12-05T14:15:00Z");
  test("paper typed at 9:15 AM lands on this morning's run", () => {
    expect(checkAdminWriteDate(undefined, nineFifteen)).toEqual({
      ok: true,
      localDate: "2026-12-05",
    });
    expect(checkAdminWriteDate("2026-12-05", nineFifteen)).toEqual({
      ok: true,
      localDate: "2026-12-05",
    });
  });

  test("Sunday night typing for Saturday is allowed when the date is sent", () => {
    expect(checkAdminWriteDate("2026-12-05", at("2026-12-07T02:00:00Z"))).toEqual({
      ok: true,
      localDate: "2026-12-05",
    });
  });

  test("cancelled dates stay blocked", () => {
    expect(checkAdminWriteDate("2026-11-21", nineFifteen)).toMatchObject({
      ok: false,
      status: 409,
    });
  });

  test("future runs other than the upcoming one are blocked; reads are fine", () => {
    expect(checkAdminWriteDate("2026-12-12", nineFifteen)).toMatchObject({
      ok: false,
      status: 409,
    });
    expect(checkAdminReadDate("2026-12-12", nineFifteen)).toEqual({
      ok: true,
      localDate: "2026-12-12",
    });
    // Midweek the upcoming Saturday is writable (owner pre-checks someone in).
    expect(checkAdminWriteDate("2026-12-05", at("2026-12-03T15:00:00Z"))).toEqual({
      ok: true,
      localDate: "2026-12-05",
    });
  });

  test("too far back and bad dates are refused", () => {
    expect(checkAdminWriteDate("2026-08-01", nineFifteen)).toMatchObject({ ok: false });
    expect(checkAdminWriteDate("2026-12-04", nineFifteen)).toMatchObject({
      ok: false,
      status: 400,
    });
  });
});
