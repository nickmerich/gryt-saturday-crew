import { describe, expect, test } from "bun:test";
import { buildRoster, loadRosterWaivers } from "../src/lib/roster/handlers.server";
import { ACTIVE_WAIVER_SEASON } from "../src/lib/waiver-season";
import { rosterWaiverView } from "../src/lib/roster/view";

// Synthetic people only.
const rsvp = (name: string, contact: string, created_at = "2027-01-01T12:00:00.000Z") => ({
  id: name,
  name,
  contact,
  event_label: "Run #35",
  pace: null,
  created_at,
});
const sig = (full_name: string, email: string, signed_on: string, season: number) => ({
  full_name,
  email,
  signed_on,
  season,
  waiver_version: `gryt-run-club-${season}-v1`,
});

describe("roster waiver on file means the active season", () => {
  test("a 2026-only signer is not on file for 2027 but keeps their 2026 date visible", () => {
    const [entry] = buildRoster(
      [rsvp("Sample Parent", "family@example.com")],
      [sig("Sample Parent", "family@example.com", "2026-10-01", 2026)],
      2027,
    );
    expect(entry!.waiver).toBeNull();
    expect(entry!.pastWaiver).toEqual({
      signedOn: "2026-10-01",
      season: 2026,
      version: "gryt-run-club-2026-v1",
    });
  });

  test("a 2027 signer is on file", () => {
    const [entry] = buildRoster(
      [rsvp("Sample Parent", "family@example.com")],
      [sig("Sample Parent", "family@example.com", "2027-01-02", 2027)],
      2027,
    );
    expect(entry!.waiver).toMatchObject({ signedOn: "2027-01-02", season: 2027 });
    expect(entry!.pastWaiver).toBeNull();
  });

  test("a signer with both shows 2027 as on file and 2026 as history", () => {
    const [entry] = buildRoster(
      [rsvp("Sample Parent", "family@example.com")],
      [
        sig("Sample Parent", "family@example.com", "2026-10-01", 2026),
        sig("Sample Parent", "family@example.com", "2027-01-02", 2027),
      ],
      2027,
    );
    expect(entry!.waiver?.signedOn).toBe("2027-01-02");
    expect(entry!.pastWaiver?.signedOn).toBe("2026-10-01");
  });

  test("before the rollover a 2026 row reads exactly as it did (decision B)", () => {
    const [entry] = buildRoster(
      [rsvp("Sample Walker", "412-555-0101")],
      [sig("Sample Walker", "walker@example.com", "2026-09-01", 2026)],
      2026,
    );
    expect(entry!.waiver).toEqual({
      signedOn: "2026-09-01",
      season: 2026,
      version: "gryt-run-club-2026-v1",
    });
  });

  test("rows without a season are 2026 history, never 2027", () => {
    const [entry] = buildRoster(
      [rsvp("Sample Parent", "family@example.com")],
      [{ full_name: "Sample Parent", email: "family@example.com", signed_on: "2026-06-01" }],
      2027,
    );
    expect(entry!.waiver).toBeNull();
    expect(entry!.pastWaiver?.season).toBe(2026);
  });

  test("identity rules unchanged: email match, else name, inside each season", () => {
    const roster = buildRoster(
      [rsvp("Nick Name", "solo@example.com"), rsvp("Sample Walker", "")],
      [
        sig("Samuel Solo", "solo@example.com", "2027-01-02", 2027),
        sig("Sample Walker", "other@example.com", "2027-01-02", 2027),
      ],
      2027,
    );
    expect(roster.find((r) => r.contact === "solo@example.com")!.waiver?.signedOn).toBe("2027-01-02");
    expect(roster.find((r) => r.name === "Sample Walker")!.waiver?.signedOn).toBe("2027-01-02");
  });
});

describe("the season is filtered in the query, before the 2,000-row limit", () => {
  test("one query for the active season and one for earlier seasons", async () => {
    const calls: unknown[][] = [];
    const db = {
      from: (table: string) => {
        const call: unknown[] = [table];
        calls.push(call);
        const builder: Record<string, unknown> = {};
        for (const op of ["select", "eq", "lt", "order", "limit"]) {
          builder[op] = (...a: unknown[]) => {
            call.push([op, ...a]);
            return builder;
          };
        }
        builder.then = (resolve: (v: unknown) => unknown) =>
          Promise.resolve({ data: [], error: null }).then(resolve);
        return builder;
      },
    };
    await loadRosterWaivers(db as never);
    const columns = "full_name,email,signed_on,season,waiver_version";
    expect(calls).toEqual([
      ["waiver_signatures", ["select", columns], ["eq", "season", ACTIVE_WAIVER_SEASON], ["order", "signed_on", { ascending: false }], ["limit", 2000]],
      ["waiver_signatures", ["select", columns], ["lt", "season", ACTIVE_WAIVER_SEASON], ["order", "signed_on", { ascending: false }], ["limit", 2000]],
    ]);
  });
});

describe("roster page tolerates a reply from an older server during a deploy", () => {
  const w2026 = { signedOn: "2026-10-01", season: 2026, version: "gryt-run-club-2026-v1" };
  const w2027 = { signedOn: "2027-01-02", season: 2027, version: "gryt-run-club-2027-v1" };

  test("an old reply's 2026 waiver is history, never a 2027 badge", () => {
    expect(rosterWaiverView({ waiver: w2026 }, 2027)).toEqual({ current: null, past: w2026 });
  });
  test("a new reply is shown as sent", () => {
    expect(rosterWaiverView({ waiver: w2027, pastWaiver: w2026 }, 2027)).toEqual({ current: w2027, past: w2026 });
    expect(rosterWaiverView({ waiver: null, pastWaiver: null }, 2027)).toEqual({ current: null, past: null });
  });
});
