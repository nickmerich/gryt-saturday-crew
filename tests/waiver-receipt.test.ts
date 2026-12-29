import { describe, expect, test } from "bun:test";
import {
  ACTIVE_WAIVER,
  ACTIVE_WAIVER_SEASON,
  FIRST_WAIVER_SEASON,
  activeStoredWaiverReceipt,
  parseStoredWaiverReceipt,
} from "../src/lib/waiver-season";

const OLD_KEY = "gryt_waiver_2026";

function store(items: Record<string, string>) {
  const reads: string[] = [];
  return {
    reads,
    getItem(key: string) {
      reads.push(key);
      return key in items ? items[key] : null;
    },
  };
}

const seasonless = JSON.stringify({ id: "a", signed_on: "2026-05-02", name: "Test Runner" });
const active = JSON.stringify({
  id: "b",
  signed_on: "2027-01-02",
  name: "Test Runner",
  season: ACTIVE_WAIVER_SEASON,
});

describe("stored waiver receipts", () => {
  test("a receipt without a season is a 2026 receipt", () => {
    expect(parseStoredWaiverReceipt(seasonless)?.season).toBe(FIRST_WAIVER_SEASON);
  });

  test("bad or incomplete data is ignored", () => {
    expect(parseStoredWaiverReceipt("{not json")).toBeNull();
    expect(parseStoredWaiverReceipt(null)).toBeNull();
    expect(parseStoredWaiverReceipt(JSON.stringify({ id: "x" }))).toBeNull();
  });

  test("an unknown season falls back to 2026, not the active season", () => {
    const raw = JSON.stringify({ id: "a", signed_on: "2026-05-02", name: "T", season: 2099 });
    expect(parseStoredWaiverReceipt(raw)?.season).toBe(FIRST_WAIVER_SEASON);
  });

  test("an active-season receipt under the active key counts", () => {
    const s = store({ [ACTIVE_WAIVER.storageKey]: active });
    expect(activeStoredWaiverReceipt(s)?.id).toBe("b");
  });

  test("a seasonless receipt under the active key does not count", () => {
    const s = store({ [ACTIVE_WAIVER.storageKey]: seasonless });
    expect(activeStoredWaiverReceipt(s)).toBeNull();
  });

  test("the old 2026 key is never read and never counts", () => {
    const s = store({ [OLD_KEY]: active });
    expect(activeStoredWaiverReceipt(s)).toBeNull();
    expect(s.reads).toEqual([ACTIVE_WAIVER.storageKey]);
    expect(ACTIVE_WAIVER.storageKey).not.toBe(OLD_KEY);
  });

  test("a guardian is kept when present", () => {
    const raw = JSON.stringify({ id: "c", signed_on: "2027-01-02", name: "Kid", guardian: "Parent", season: 2027 });
    expect(parseStoredWaiverReceipt(raw)?.guardian).toBe("Parent");
  });
});
