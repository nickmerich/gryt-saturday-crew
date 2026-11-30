import { describe, expect, test } from "bun:test";
import {
  isMissingColumnError,
  isMissingTableError,
  writeWithExtrasFallback,
} from "../src/lib/checkin/schema-fallback";
import {
  saveHeadcount,
  savePaperEntry,
  saveSelfCheckin,
  selfCheckinSuccess,
  trackingStatus,
  waiverMatcher,
  mergePeople,
} from "../src/lib/checkin/handlers.server";
import { occurrenceFor } from "../src/lib/run-schedule";

type Row = Record<string, unknown>;
type Err = { code: string; message: string } | null;

/**
 * A tiny in-memory stand-in for the Supabase query builder, enough for the
 * check-in writes. `migrated: false` behaves like production before 0017:
 * the first_timer / brought_by columns and run_headcounts table do not exist,
 * and PostgREST answers with its real error codes.
 */
function fakeDb(opts: { migrated: boolean; outage?: boolean }) {
  const tables: Record<string, Row[]> = {
    run_checkins: [],
    run_checkin_audit: [],
    run_headcounts: [],
  };
  const baseColumns = [
    "id",
    "event_id",
    "event_date",
    "person_key",
    "name",
    "contact",
    "source",
    "status",
    "note",
    "checked_in_at",
    "checked_in_by",
    "updated_at",
  ];
  const columns: Record<string, string[] | null> = {
    run_checkins: opts.migrated ? [...baseColumns, "first_timer", "brought_by"] : baseColumns,
    run_checkin_audit: null,
    run_headcounts: opts.migrated ? null : (undefined as unknown as null),
  };
  const calls: Array<{ table: string; op: string; row?: Row }> = [];
  let ids = 0;

  function from(table: string) {
    const exists = !(table === "run_headcounts" && !opts.migrated);
    const missingTable: Err = {
      code: "PGRST205",
      message: `Could not find the table 'public.${table}' in the schema cache`,
    };
    const filters: Array<[string, unknown]> = [];
    let op: "select" | "insert" | "upsert" | "update" = "select";
    let payload: Row | null = null;
    let selectCols = "*";
    let onConflict = "";

    const unknownColumn = (row: Row): string | null => {
      const cols = columns[table];
      if (!cols) return null;
      return Object.keys(row).find((k) => !cols.includes(k)) ?? null;
    };
    const shape = (row: Row): Row => {
      const cols = columns[table];
      if (!cols) return { ...row };
      const out: Row = {};
      for (const c of cols) out[c] = row[c] ?? null;
      return out;
    };
    const matches = (row: Row) => filters.every(([k, v]) => row[k] === v);

    function run(single: boolean): { data: unknown; error: Err } {
      if (opts.outage)
        return { data: null, error: { code: "503", message: "upstream unavailable" } };
      if (!exists) return { data: null, error: missingTable };
      const rows = tables[table]!;
      if (op === "select") {
        if (selectCols !== "*") {
          const bad = selectCols
            .split(",")
            .find((c) => columns[table] && !columns[table]!.includes(c));
          if (bad)
            return {
              data: null,
              error: { code: "42703", message: `column run_checkins.${bad} does not exist` },
            };
        }
        const found = rows.filter(matches).map(shape);
        return { data: single ? (found[0] ?? null) : found, error: null };
      }
      const bad = unknownColumn(payload!);
      if (bad) {
        return {
          data: null,
          error: {
            code: "PGRST204",
            message: `Could not find the '${bad}' column of '${table}' in the schema cache`,
          },
        };
      }
      calls.push({ table, op, row: payload! });
      if (op === "update") {
        const hit = rows.filter(matches);
        for (const r of hit) Object.assign(r, payload);
        return { data: single ? (hit[0] ? { id: hit[0].id } : null) : hit, error: null };
      }
      const keys = onConflict
        ? onConflict.split(",")
        : table === "run_checkins"
          ? ["event_id", "person_key"]
          : [];
      const clash = keys.length
        ? rows.find((r) => keys.every((k) => r[k] === payload![k]))
        : undefined;
      if (clash && op === "insert")
        return { data: null, error: { code: "23505", message: "duplicate key" } };
      if (clash) {
        Object.assign(clash, payload);
        return { data: { id: clash.id }, error: null };
      }
      const row = { id: `id-${++ids}`, ...payload };
      rows.push(row);
      return { data: { id: row.id }, error: null };
    }

    const builder = {
      select(cols = "*") {
        if (op === "select") selectCols = cols;
        return builder;
      },
      insert(row: Row) {
        op = "insert";
        payload = row;
        return builder;
      },
      upsert(row: Row, o?: { onConflict?: string }) {
        op = "upsert";
        payload = row;
        onConflict = o?.onConflict ?? "";
        return builder;
      },
      update(row: Row) {
        op = "update";
        payload = row;
        return builder;
      },
      eq(k: string, v: unknown) {
        filters.push([k, v]);
        return builder;
      },
      order() {
        return builder;
      },
      limit() {
        return builder;
      },
      in() {
        return builder;
      },
      single: () => Promise.resolve(run(true)),
      maybeSingle: () => Promise.resolve(run(true)),
      then(resolve: (v: unknown) => unknown, reject?: (e: unknown) => unknown) {
        return Promise.resolve(run(false)).then(resolve, reject);
      },
    };
    return builder;
  }
  return { db: { from } as never, tables, calls };
}

const run = occurrenceFor("2026-12-05", new Date("2026-12-05T12:00:00Z"));
const runner = {
  name: "Sample Runner",
  contact: "sample@example.com",
  firstTimer: true,
  broughtBy: "Test Friend",
};

describe("error recognition is narrow", () => {
  test("missing column errors name the column", () => {
    expect(
      isMissingColumnError(
        {
          code: "PGRST204",
          message: "Could not find the 'first_timer' column of 'run_checkins' in the schema cache",
        },
        ["first_timer"],
      ),
    ).toBe(true);
    expect(
      isMissingColumnError(
        { code: "42703", message: "column run_checkins.brought_by does not exist" },
        ["brought_by"],
      ),
    ).toBe(true);
    expect(
      isMissingColumnError({ code: "PGRST204", message: "Could not find the 'name' column" }, [
        "first_timer",
      ]),
    ).toBe(false);
    expect(
      isMissingColumnError({ code: "42501", message: "permission denied first_timer" }, [
        "first_timer",
      ]),
    ).toBe(false);
    expect(isMissingColumnError(null, ["first_timer"])).toBe(false);
  });

  test("missing table errors name the table", () => {
    expect(
      isMissingTableError(
        {
          code: "PGRST205",
          message: "Could not find the table 'public.run_headcounts' in the schema cache",
        },
        "run_headcounts",
      ),
    ).toBe(true);
    expect(
      isMissingTableError(
        { code: "42P01", message: 'relation "public.run_headcounts" does not exist' },
        "run_headcounts",
      ),
    ).toBe(true);
    expect(
      isMissingTableError(
        { code: "42P01", message: 'relation "public.run_checkins" does not exist' },
        "run_headcounts",
      ),
    ).toBe(false);
  });

  test("other failures are not retried", async () => {
    let attempts = 0;
    const result = await writeWithExtrasFallback(async () => {
      attempts++;
      return { data: null, error: { code: "503", message: "down" } };
    });
    expect(attempts).toBe(1);
    expect(result.error).not.toBeNull();
    expect(result.extrasSaved).toBe(false);
  });
});

describe("before migration 0017 is applied", () => {
  test("a runner check-in still saves name and contact, without the new fields", async () => {
    const { db, tables } = fakeDb({ migrated: false });
    const saved = await saveSelfCheckin(db, { occurrence: run, input: runner, mode: "d" });
    expect(saved).toEqual({ ok: true, extrasSaved: false });
    expect(tables.run_checkins).toHaveLength(1);
    expect(tables.run_checkins[0]).toMatchObject({
      name: "Sample Runner",
      contact: "sample@example.com",
      source: "self",
      checked_in_by: "trailhead-sign",
    });
    expect("first_timer" in tables.run_checkins[0]!).toBe(false);
  });

  test("a paper entry still saves and reports the pending update", async () => {
    const { db, tables } = fakeDb({ migrated: false });
    const saved = await savePaperEntry(db, {
      occurrence: run,
      input: { name: "Sample Walker", contact: "", firstTimer: true, broughtBy: null, note: null },
      actor: "owner@example.com",
      source: "paper",
    });
    expect(saved).toMatchObject({ ok: true, body: { extrasSaved: false } });
    expect(tables.run_checkins[0]).toMatchObject({ name: "Sample Walker", source: "paper" });
  });

  test("tracking reports needs-update and headcount refuses clearly", async () => {
    const { db } = fakeDb({ migrated: false });
    expect(await trackingStatus(db)).toBe("needs-update");
    expect(
      await saveHeadcount(db, { occurrence: run, headcount: 50, actor: "owner@example.com" }),
    ).toMatchObject({ ok: false, status: 409 });
  });

  test("an outage is not mistaken for a missing update", async () => {
    const { db } = fakeDb({ migrated: false, outage: true });
    expect(await trackingStatus(db)).toBe("unavailable");
    expect(await saveSelfCheckin(db, { occurrence: run, input: runner, mode: "r" })).toEqual({
      ok: false,
    });
  });
});

describe("after migration 0017", () => {
  test("first-timer and brought-by are stored", async () => {
    const { db, tables } = fakeDb({ migrated: true });
    expect(await trackingStatus(db)).toBe("ready");
    expect(await saveSelfCheckin(db, { occurrence: run, input: runner, mode: "r" })).toEqual({
      ok: true,
      extrasSaved: true,
    });
    expect(tables.run_checkins[0]).toMatchObject({ first_timer: true, brought_by: "Test Friend" });
    expect(
      await saveHeadcount(db, { occurrence: run, headcount: 50, actor: "owner@example.com" }),
    ).toEqual({ ok: true });
    expect(tables.run_headcounts[0]).toMatchObject({
      event_id: "gryt-run-2026-12-05",
      headcount: 50,
    });
  });

  test("a repeat scan does not change name, time or source, and a removed row stays removed", async () => {
    const { db, tables } = fakeDb({ migrated: true });
    await saveSelfCheckin(db, {
      occurrence: run,
      input: runner,
      mode: "r",
      now: new Date("2026-12-05T11:50:00Z"),
    });
    const first = { ...tables.run_checkins[0] };
    await saveSelfCheckin(db, {
      occurrence: run,
      input: { ...runner, name: "Sample  RUNNER", firstTimer: false },
      mode: "d",
    });
    expect(tables.run_checkins).toHaveLength(1);
    expect(tables.run_checkins[0]).toMatchObject({
      name: first.name,
      checked_in_at: first.checked_in_at,
      first_timer: true,
    });

    tables.run_checkins[0]!.status = "removed";
    expect(await saveSelfCheckin(db, { occurrence: run, input: runner, mode: "r" })).toEqual({
      ok: false,
      confirm: true,
    });
    expect(tables.run_checkins[0]!.status).toBe("removed");
  });

  test("paper entry for someone who already scanned updates instead of duplicating", async () => {
    const { db, tables } = fakeDb({ migrated: true });
    await saveSelfCheckin(db, {
      occurrence: run,
      input: { ...runner, firstTimer: false, broughtBy: null },
      mode: "r",
    });
    const saved = await savePaperEntry(db, {
      occurrence: run,
      input: {
        name: "S. Runner",
        contact: "Sample@Example.com ",
        firstTimer: true,
        broughtBy: "Test Friend",
        note: null,
        sharedContact: false,
        confirmSame: true,
      },
      actor: "owner@example.com",
      source: "paper",
    });
    expect(saved).toMatchObject({ ok: true, body: { updatedExisting: true, extrasSaved: true } });
    expect(tables.run_checkins).toHaveLength(1);
    expect(tables.run_checkins[0]).toMatchObject({
      name: "Sample Runner",
      source: "self",
      first_timer: true,
      brought_by: "Test Friend",
    });
  });

  test("a name-only paper entry matching an existing name is flagged, not merged", async () => {
    const { db, tables } = fakeDb({ migrated: true });
    await saveSelfCheckin(db, { occurrence: run, input: runner, mode: "r" });
    const saved = await savePaperEntry(db, {
      occurrence: run,
      input: {
        name: "sample runner",
        contact: "",
        firstTimer: null,
        broughtBy: null,
        note: null,
        sharedContact: false,
        confirmSame: false,
      },
      actor: "owner@example.com",
      source: "paper",
    });
    expect(saved).toMatchObject({ ok: true, body: { similarName: true } });
    expect(tables.run_checkins).toHaveLength(2);
  });
});

const paper = (o: Partial<Record<string, unknown>> = {}) =>
  ({
    name: "Sample Parent",
    contact: "family@example.com",
    firstTimer: true,
    broughtBy: "Test Friend",
    note: null,
    sharedContact: false,
    confirmSame: false,
    ...o,
  }) as never;

describe("degraded answers are reported to the runner", () => {
  test("before the update, the success body says the answers did not save", async () => {
    const { db } = fakeDb({ migrated: false });
    const saved = await saveSelfCheckin(db, { occurrence: run, input: runner, mode: "d" });
    expect(saved).toEqual({ ok: true, extrasSaved: false });
    const body = selfCheckinSuccess(runner, run, saved.ok ? saved.extrasSaved : true);
    expect(body).toEqual({
      ok: true,
      firstName: "Sample",
      runNumber: run.runNumber,
      firstTimer: true,
      answersSaved: false,
    });
    expect(JSON.stringify(body)).not.toContain("example.com");
  });

  test("a repeat scan before the update also says so", async () => {
    const { db } = fakeDb({ migrated: false });
    await saveSelfCheckin(db, { occurrence: run, input: runner, mode: "d" });
    expect(await saveSelfCheckin(db, { occurrence: run, input: runner, mode: "d" })).toEqual({
      ok: true,
      extrasSaved: false,
    });
  });

  test("after the update, answers are saved", async () => {
    const { db } = fakeDb({ migrated: true });
    const saved = await saveSelfCheckin(db, { occurrence: run, input: runner, mode: "d" });
    expect(selfCheckinSuccess(runner, run, saved.ok && saved.extrasSaved).answersSaved).toBe(true);
  });
});

describe("shared family contact is never silently merged", () => {
  test("two runners scanning with one email get their own rows", async () => {
    const { db, tables } = fakeDb({ migrated: true });
    await saveSelfCheckin(db, {
      occurrence: run,
      input: {
        name: "Sample Parent",
        contact: "family@example.com",
        firstTimer: false,
        broughtBy: null,
      },
      mode: "d",
    });
    await saveSelfCheckin(db, {
      occurrence: run,
      input: {
        name: "Sample Kid",
        contact: "family@example.com",
        firstTimer: true,
        broughtBy: "Sample Parent",
      },
      mode: "d",
    });
    expect(tables.run_checkins).toHaveLength(2);
    const parent = tables.run_checkins.find((r) => r.name === "Sample Parent")!;
    const kid = tables.run_checkins.find((r) => r.name === "Sample Kid")!;
    expect(parent).toMatchObject({
      person_key: "e:family@example.com",
      first_timer: false,
      brought_by: null,
    });
    expect(kid).toMatchObject({
      person_key: "n:sample kid",
      contact: "family@example.com",
      first_timer: true,
    });
  });

  test("paper entry with a shared contact asks first, then adds a separate row", async () => {
    const { db, tables } = fakeDb({ migrated: true });
    await saveSelfCheckin(db, {
      occurrence: run,
      input: {
        name: "Sample Parent",
        contact: "family@example.com",
        firstTimer: false,
        broughtBy: null,
      },
      mode: "d",
    });
    const asked = await savePaperEntry(db, {
      occurrence: run,
      input: paper({ name: "Sample Kid" }),
      actor: "owner@example.com",
      source: "paper",
    });
    expect(asked).toMatchObject({ ok: false, status: 409, sharedContactWith: "Sample Parent" });
    expect(tables.run_checkins).toHaveLength(1);
    expect(tables.run_checkins[0]).toMatchObject({ first_timer: false, brought_by: null });

    const added = await savePaperEntry(db, {
      occurrence: run,
      input: paper({ name: "Sample Kid", sharedContact: true }),
      actor: "owner@example.com",
      source: "paper",
    });
    expect(added).toMatchObject({ ok: true });
    expect(tables.run_checkins).toHaveLength(2);
    expect(tables.run_checkins[0]).toMatchObject({ name: "Sample Parent", first_timer: false });
    expect(tables.run_checkins[1]).toMatchObject({ person_key: "n:sample kid", first_timer: true });
  });
});

describe("paper entry racing a QR scan", () => {
  test("a scan that lands between the read and the insert is updated, not overwritten", async () => {
    const fake = fakeDb({ migrated: true });
    const scanned = {
      id: "id-scan",
      event_id: run.id,
      event_date: run.localDate,
      person_key: "e:family@example.com",
      name: "Sample Parent",
      contact: "family@example.com",
      source: "self",
      status: "present",
      note: null,
      checked_in_at: "2026-12-05T11:55:00.000Z",
      checked_in_by: "qr-scan",
      updated_at: "2026-12-05T11:55:00.000Z",
      first_timer: null,
      brought_by: null,
    };
    let firstRead = true;
    const racyDb = {
      from(table: string) {
        const b = (fake.db as { from: (t: string) => Record<string, unknown> }).from(table);
        if (table === "run_checkins" && firstRead) {
          firstRead = false;
          b.then = (resolve: (v: unknown) => unknown) => {
            // Our read sees nobody, then the scan lands before our insert.
            fake.tables.run_checkins.push(scanned);
            return Promise.resolve({ data: [], error: null }).then(resolve);
          };
        }
        return b;
      },
    } as never;
    const saved = await savePaperEntry(racyDb, {
      occurrence: run,
      input: paper(),
      actor: "owner@example.com",
      source: "paper",
      now: new Date("2026-12-05T12:30:00Z"),
    });
    expect(saved).toMatchObject({ ok: true, body: { updatedExisting: true } });
    expect(fake.tables.run_checkins).toHaveLength(1);
    expect(fake.tables.run_checkins[0]).toMatchObject({
      name: "Sample Parent",
      source: "self",
      checked_in_at: "2026-12-05T11:55:00.000Z",
      checked_in_by: "qr-scan",
      first_timer: true,
      brought_by: "Test Friend",
    });
  });
});

describe("waiver matching with shared contacts", () => {
  const signatures = [
    { full_name: "Sample Parent", email: "Family@Example.com", signed_on: "2026-10-01" },
    { full_name: "Sample Walker", email: null, signed_on: "2026-09-01" },
    { full_name: "Sam Solo", email: "solo@example.com", signed_on: "2026-08-01" },
  ];
  const waiverFor = waiverMatcher(signatures);

  test("email plus name matches", () => {
    expect(waiverFor("sample parent", "family@example.com")).toBe("2026-10-01");
  });
  test("a family member sharing the email never inherits the signature, whoever checked in first", () => {
    expect(waiverFor("Sample Kid", "family@example.com")).toBeNull();
  });
  test("a nickname under the same email is left unmatched for the owner to check", () => {
    expect(waiverFor("Samuel Solo", "solo@example.com")).toBeNull();
  });
  test("phone or no contact falls back to name", () => {
    expect(waiverFor("Sample Walker", "")).toBe("2026-09-01");
    expect(waiverFor("Sample Walker", "412-555-0101")).toBe("2026-09-01");
    expect(waiverFor("Nobody Here", "")).toBeNull();
  });
});

describe("removed rows before the update", () => {
  test("a removed runner is sent to the clipboard even before migration 0017", async () => {
    const { db, tables } = fakeDb({ migrated: false });
    await saveSelfCheckin(db, { occurrence: run, input: runner, mode: "r" });
    tables.run_checkins[0]!.status = "removed";
    expect(await saveSelfCheckin(db, { occurrence: run, input: runner, mode: "r" })).toEqual({
      ok: false,
      confirm: true,
    });
    expect(tables.run_checkins[0]!.status).toBe("removed");
  });
});

describe("owner list shows who actually checked in", () => {
  test("a different-name scan under an RSVP's contact shows the scanner and their waiver", () => {
    const people = mergePeople({
      occurrence: run,
      rsvps: [
        {
          id: 1,
          name: "Sample Parent",
          contact: "family@example.com",
          event_label: `Run #${run.runNumber}`,
          party_size: 1,
          first_timer: false,
          created_at: "2026-12-03T12:00:00.000Z",
        },
      ],
      waivers: [
        { full_name: "Sample Parent", email: "family@example.com", signed_on: "2026-10-01" },
      ],
      checkins: [
        {
          person_key: "e:family@example.com",
          name: "Sample Kid",
          contact: "family@example.com",
          source: "self",
          status: "present",
          checked_in_at: "2026-12-05T11:55:00.000Z",
          checked_in_by: "qr-scan",
          first_timer: true,
          brought_by: "Sample Parent",
          note: null,
        },
      ],
    });
    const person = people.get("e:family@example.com")!;
    expect(person.name).toBe("Sample Kid");
    expect(person.waiverSignedOn).toBeNull();
    expect(person.checkedIn).toBe(true);
  });

  test("same name keeps the RSVP and its waiver", () => {
    const people = mergePeople({
      occurrence: run,
      rsvps: [
        {
          id: 1,
          name: "Sample Parent",
          contact: "family@example.com",
          event_label: `Run #${run.runNumber}`,
          party_size: 1,
          first_timer: false,
          created_at: "2026-12-03T12:00:00.000Z",
        },
      ],
      waivers: [
        { full_name: "Sample Parent", email: "family@example.com", signed_on: "2026-10-01" },
      ],
      checkins: [
        {
          person_key: "e:family@example.com",
          name: "sample parent",
          contact: "family@example.com",
          source: "self",
          status: "present",
          checked_in_at: "2026-12-05T11:55:00.000Z",
          checked_in_by: "qr-scan",
          first_timer: false,
          brought_by: null,
          note: null,
        },
      ],
    });
    const person = people.get("e:family@example.com")!;
    expect(person.name).toBe("Sample Parent");
    expect(person.waiverSignedOn).toBe("2026-10-01");
  });
});
