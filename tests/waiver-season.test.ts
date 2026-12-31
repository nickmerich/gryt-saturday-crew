import { describe, expect, test } from "bun:test";
import {
  ACTIVE_WAIVER,
  ACTIVE_WAIVER_SEASON,
  FIRST_WAIVER_SEASON,
  seasonForRunDate,
  seasonOfSignature,
  signatureCountsForSeason,
  waiverSeasonInfo,
} from "../src/lib/waiver-season";

describe("waiver season", () => {
  test("active season strings all come from one number", () => {
    expect(ACTIVE_WAIVER.season).toBe(ACTIVE_WAIVER_SEASON);
    expect(ACTIVE_WAIVER.version).toBe(`gryt-run-club-${ACTIVE_WAIVER_SEASON}-v1`);
    expect(ACTIVE_WAIVER.coverageEndLong).toBe(`December 31, ${ACTIVE_WAIVER_SEASON}`);
    expect(ACTIVE_WAIVER.coverageEndShort).toBe(`Dec 31, ${ACTIVE_WAIVER_SEASON}`);
    expect(ACTIVE_WAIVER.storageKey).toBe(`gryt_waiver_${ACTIVE_WAIVER_SEASON}`);
  });

  test("2026 records keep their own labels", () => {
    const old = waiverSeasonInfo(2026);
    expect(old.version).toBe("gryt-run-club-2026-v1");
    expect(old.coverageEndLong).toBe("December 31, 2026");
    expect(old.storageKey).toBe("gryt_waiver_2026");
  });

  test("a signature's season comes from its own row", () => {
    expect(seasonOfSignature({ season: 2026, waiver_version: "gryt-run-club-2026-v1" })).toBe(2026);
    expect(seasonOfSignature({ season: 2027, waiver_version: "gryt-run-club-2027-v1" })).toBe(2027);
    expect(seasonOfSignature({ season: null, waiver_version: "gryt-run-club-2027-v1" })).toBe(2027);
  });

  test("a row with no readable season is treated as the first season, never the active one", () => {
    expect(seasonOfSignature({})).toBe(FIRST_WAIVER_SEASON);
    expect(seasonOfSignature({ season: null, waiver_version: null })).toBe(FIRST_WAIVER_SEASON);
    expect(seasonOfSignature({ season: 1999, waiver_version: "junk" })).toBe(FIRST_WAIVER_SEASON);
  });

  test("a 2026 signature does not count for 2027", () => {
    const sig2026 = { season: 2026, waiver_version: "gryt-run-club-2026-v1" };
    expect(signatureCountsForSeason(sig2026, 2027)).toBe(false);
    expect(signatureCountsForSeason(sig2026, 2026)).toBe(true);
  });

  test("a run's season is the year of its date", () => {
    expect(seasonForRunDate("2026-12-26")).toBe(2026);
    expect(seasonForRunDate("2027-01-02")).toBe(2027);
    expect(seasonForRunDate("2027-01-02T12:00:00.000Z")).toBe(2027);
    expect(seasonForRunDate(null)).toBe(ACTIVE_WAIVER_SEASON);
  });
});
