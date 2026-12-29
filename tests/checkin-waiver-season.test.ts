import { describe, expect, test } from "bun:test";
import { loadSeasonWaivers, mergePeople, waiverMatcher } from "../src/lib/checkin/handlers.server";
import { occurrenceFor } from "../src/lib/run-schedule";

type Row = Record<string, unknown>;

// Synthetic people only. 2026 rows are history; 2027 rows are the new season.
const sig2026 = {
  full_name: "Sample Parent",
  email: "family@example.com",
  signed_on: "2026-10-01",
  season: 2026,
  waiver_version: "gryt-run-club-2026-v1",
};
const sig2027 = {
  full_name: "Sample Parent",
  email: "family@example.com",
  signed_on: "2027-01-02",
  season: 2027,
  waiver_version: "gryt-run-club-2027-v1",
};
const walker2026 = {
  full_name: "Sample Walker",
  email: null,
  signed_on: "2026-09-01",
  season: 2026,
  waiver_version: "gryt-run-club-2026-v1",
};

const january = occurrenceFor("2027-01-02", new Date("2027-01-02T13:00:00Z"));
const december = occurrenceFor("2026-12-05", new Date("2027-01-02T13:00:00Z"));

function present(name: string, contact: string): Row {
  return {
    person_key: contact.includes("@") ? `e:${contact}` : `n:${name.toLowerCase()}`,
    name,
    contact,
    source: "self",
    status: "present",
    checked_in_at: "2027-01-02T11:55:00.000Z",
    checked_in_by: "qr-scan",
    first_timer: false,
    brought_by: null,
    note: null,
  };
}

function waiverAt(
  occurrence: ReturnType<typeof occurrenceFor>,
  waivers: Row[],
  name = "Sample Parent",
  contact = "family@example.com",
) {
  const people = mergePeople({
    occurrence,
    rsvps: [],
    waivers: waivers as never,
    checkins: [present(name, contact)],
  });
  return Array.from(people.values())[0]!.waiverSignedOn;
}

describe("check-in waiver status uses the run's own season", () => {
  test("a 2026-only signer at a January 2027 run shows missing", () => {
    expect(waiverAt(january, [sig2026])).toBeNull();
  });

  test("a 2026-only signer matched by name alone also shows missing in 2027", () => {
    expect(waiverAt(january, [walker2026], "Sample Walker", "412-555-0101")).toBeNull();
  });

  test("a 2027 signer shows signed", () => {
    expect(waiverAt(january, [sig2027])).toBe("2027-01-02");
  });

  test("a signer with both seasons shows the 2027 date, whatever the row order", () => {
    expect(waiverAt(january, [sig2027, sig2026])).toBe("2027-01-02");
    expect(waiverAt(january, [sig2026, sig2027])).toBe("2027-01-02");
  });

  test("reopening a December 2026 run still honors 2026 signatures", () => {
    expect(waiverAt(december, [sig2026])).toBe("2026-10-01");
    expect(waiverAt(december, [sig2027, sig2026])).toBe("2026-10-01");
  });

  test("a 2027 signature does not count backward for a 2026 run", () => {
    expect(waiverAt(december, [sig2027])).toBeNull();
  });

  test("rows without a season are 2026 rows, never 2027", () => {
    const legacy = { full_name: "Sample Parent", email: "family@example.com", signed_on: "2026-06-01" };
    expect(waiverAt(january, [legacy])).toBeNull();
    expect(waiverAt(december, [legacy])).toBe("2026-06-01");
  });

  test("identity rules are unchanged inside a season: shared email never inherits", () => {
    expect(waiverAt(january, [sig2027], "Sample Kid", "family@example.com")).toBeNull();
  });

  test("the matcher without a season keeps its old behavior", () => {
    expect(waiverMatcher([sig2026 as never])("Sample Parent", "family@example.com")).toBe("2026-10-01");
  });
});

describe("the season is filtered in the query, before the 2,000-row limit", () => {
  test("loadSeasonWaivers asks for one season, newest first, limited after filtering", () => {
    const calls: Array<[string, ...unknown[]]> = [];
    const builder: Record<string, (...a: unknown[]) => unknown> = {};
    for (const op of ["select", "eq", "order", "limit"]) {
      builder[op] = (...a: unknown[]) => {
        calls.push([op, ...a]);
        return builder;
      };
    }
    const db = {
      from: (table: string) => {
        calls.push(["from", table]);
        return builder;
      },
    };
    loadSeasonWaivers(db as never, 2027);
    expect(calls).toEqual([
      ["from", "waiver_signatures"],
      ["select", "full_name,email,signed_on,season,waiver_version"],
      ["eq", "season", 2027],
      ["order", "signed_on", { ascending: false }],
      ["limit", 2000],
    ]);
  });
});
