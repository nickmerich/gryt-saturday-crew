import type { SupabaseClient } from "@supabase/supabase-js";
import { isAdminEmail } from "@/lib/admin/allowlist";
import { getOccurrence, nyDateKey, occurrenceFor, type RunOccurrence } from "@/lib/run-schedule";
import { finishedRunDates, summarizeStreaks } from "@/lib/streaks";
import { contactKind, identityKey, normalizeEmail, normalizeName } from "./identity";
import { seasonForRunDate, signatureCountsForSeason } from "@/lib/waiver-season";
import {
  checkAdminReadDate,
  checkAdminWriteDate,
  isCancelledRunDate,
  parseRunDate,
  signWindowOpen,
} from "./run-dates";
import {
  HEADCOUNT_TABLE,
  EXTRA_CHECKIN_COLUMNS,
  isMissingColumnError,
  isMissingTableError,
  withoutExtras,
  writeWithExtrasFallback,
} from "./schema-fallback";
import {
  CREDENTIAL_MAX,
  readJsonObject,
  validateClaim,
  validHeadcount,
  validatePaperEntry,
  validateSelfCheckin,
  type PaperEntryInput,
  type SelfCheckinInput,
} from "./validate";
import type { CheckinMutationResponse, CheckinPerson, CheckinResponse } from "./types";

function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

async function database(): Promise<SupabaseClient> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  // The admin client is a lazy proxy: touching a property is what actually
  // creates it, so a missing service key throws here, inside the caller's try.
  void (supabaseAdmin as unknown as SupabaseClient).from;
  return supabaseAdmin as unknown as SupabaseClient;
}

async function admin(request: Request, db: SupabaseClient) {
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return null;
  const { data, error } = await db.auth.getUser(token);
  return !error && data.user?.email_confirmed_at && isAdminEmail(data.user.email)
    ? data.user.email!
    : null;
}

const DENIED = "Sign in with an existing GRYT admin account.";

async function gate(request: Request) {
  if (!request.headers.get("authorization")?.match(/^Bearer .+$/)) {
    return { error: json({ error: DENIED }, 403) } as const;
  }
  let db: SupabaseClient;
  try {
    db = await database();
  } catch {
    return { error: json({ error: "Check-in is temporarily unavailable." }, 503) } as const;
  }
  const actor = await admin(request, db);
  if (!actor) return { error: json({ error: DENIED }, 403) } as const;
  return { db, actor } as const;
}

type Db = SupabaseClient;
type Row = Record<string, unknown>;

/* --------------------------------------------------------------------------
 * Schema readiness (migration 0017)
 * ------------------------------------------------------------------------ */

export type Tracking = CheckinResponse["tracking"];

/** Is migration 0017 applied? Only the exact missing column/table errors count as "no". */
export async function trackingStatus(db: Db): Promise<Tracking> {
  const [columns, table] = await Promise.all([
    db.from("run_checkins").select(EXTRA_CHECKIN_COLUMNS.join(",")).limit(1),
    db.from(HEADCOUNT_TABLE).select("event_id").limit(1),
  ]);
  if (isMissingColumnError(columns.error, EXTRA_CHECKIN_COLUMNS)) return "needs-update";
  if (isMissingTableError(table.error, HEADCOUNT_TABLE)) return "needs-update";
  if (columns.error || table.error) return "unavailable";
  return "ready";
}

async function loadHeadcount(db: Db, eventId: string): Promise<number | null> {
  const { data, error } = await db
    .from(HEADCOUNT_TABLE)
    .select("headcount")
    .eq("event_id", eventId)
    .maybeSingle();
  if (error || !data) return null;
  const value = (data as Row).headcount;
  return typeof value === "number" ? value : null;
}

async function audit(db: Db, entry: Row) {
  const { error } = await db.from("run_checkin_audit").insert(entry);
  if (error) console.error("Check-in audit write failed", error.code);
}

/* --------------------------------------------------------------------------
 * Owner: list
 * ------------------------------------------------------------------------ */

export type WaiverRow = {
  full_name: unknown;
  email: unknown;
  signed_on: unknown;
  season?: number | null;
  waiver_version?: string | null;
};

/**
 * Signatures for one waiver season, newest first. `season` is NOT NULL, so
 * the version is not needed. The season is filtered in
 * the query, so the 2,000-row limit only ever counts that season's rows and
 * older seasons can never push current signatures out of the list.
 */
export function loadSeasonWaivers(db: Db, season: number) {
  return db
    .from("waiver_signatures")
    .select("full_name,email,signed_on,season")
    .eq("season", season)
    .order("signed_on", { ascending: false })
    .limit(2000);
}

/**
 * Who has a signed waiver. Rows are newest first.
 *
 * - Email contact: a signature with the same email and the same name, or the
 *   same name under any email. The email alone never counts, so a family
 *   member sharing an email never inherits someone else's signature. A
 *   nickname that does not match shows as "no waiver" for the owner to check,
 *   which is safer than a false "signed".
 * - Phone or no contact: the same name counts, as before.
 */
export function waiverMatcher(rows: WaiverRow[], season?: number) {
  const byEmailName = new Map<string, string>();
  const byName = new Map<string, string>();
  for (const row of rows) {
    // Only signatures for this run's season count, checked before matching so
    // an older signature can never stand in for a missing current one.
    if (season !== undefined && !signatureCountsForSeason(row, season)) continue;
    const email = normalizeEmail(typeof row.email === "string" ? row.email : "");
    const name = normalizeName(typeof row.full_name === "string" ? row.full_name : "");
    const signedOn = String(row.signed_on ?? "");
    if (!signedOn) continue;
    if (email) {
      const both = `${email}|${name}`;
      if (!byEmailName.has(both)) byEmailName.set(both, signedOn);
    }
    if (name && !byName.has(name)) byName.set(name, signedOn);
  }
  return (name: string, contact: string): string | null => {
    const n = normalizeName(name);
    if (contactKind(contact) === "email") {
      // Email and name together, or the name on its own. Never the email
      // alone: a family sharing one email must each have signed.
      return byEmailName.get(`${normalizeEmail(contact)}|${n}`) ?? byName.get(n) ?? null;
    }
    return byName.get(n) ?? null;
  };
}

/**
 * Merge this run's RSVPs and check-in rows into one list. Pure, so the
 * display rules are tested: a check-in under the same contact as an RSVP but a
 * different name shows the person who actually checked in, with their waiver.
 */
export function mergePeople(args: {
  occurrence: RunOccurrence;
  rsvps: Row[];
  waivers: WaiverRow[];
  checkins: Row[];
}): Map<string, CheckinPerson> {
  const { occurrence } = args;
  // A run counts signatures from its own season (the year of its date), so
  // reopening a December 2026 run still honors 2026 signatures.
  const label = `Run #${occurrence.runNumber}`;
  // RSVPs are matched by event label when present, otherwise by the nine days
  // leading into the run — that covers the whole sign-up window for this week.
  const windowStart = new Date(new Date(occurrence.startUtc).getTime() - 9 * 864e5).toISOString();
  const waiverFor = waiverMatcher(args.waivers, seasonForRunDate(occurrence.localDate));
  const people = new Map<string, CheckinPerson>();

  for (const row of args.rsvps) {
    const createdAt = row.created_at as string;
    const eventLabel = ((row.event_label as string) ?? "").trim();
    const matchesLabel = eventLabel.includes(label) || eventLabel.includes(occurrence.localDate);
    const inWindow = createdAt >= windowStart && createdAt <= occurrence.endUtc;
    if (!matchesLabel && !inWindow) continue;

    const name = ((row.name as string) ?? "").trim();
    const contact = ((row.contact as string) ?? "").trim();
    const key = identityKey(name, contact);
    const existing = people.get(key);
    if (existing) {
      existing.rsvpCount += 1;
      existing.partySize = Math.max(existing.partySize, (row.party_size as number) ?? 1);
      existing.firstTimer = existing.firstTimer || Boolean(row.first_timer);
      continue;
    }

    people.set(key, {
      key,
      name: name || "(no name given)",
      contact,
      source: "rsvp",
      rsvpCount: 1,
      partySize: (row.party_size as number) ?? 1,
      firstTimer: Boolean(row.first_timer),
      firstTimeAnswer: null,
      broughtBy: null,
      waiverSignedOn: waiverFor(name, contact),
      checkedIn: false,
      checkedInAt: null,
      checkedInBy: null,
      note: null,
      streakCurrent: 0,
      streakLongest: 0,
    });
  }

  for (const row of args.checkins) {
    const key = row.person_key as string;
    const present = (row.status as string) === "present";
    const answer = typeof row.first_timer === "boolean" ? (row.first_timer as boolean) : null;
    const broughtBy =
      typeof row.brought_by === "string" && row.brought_by ? (row.brought_by as string) : null;
    const existing = people.get(key);
    if (existing) {
      // Same contact as an RSVP but a different person actually checked in
      // (for example a shared family email): show who is really here.
      const actualName = ((row.name as string) ?? "").trim();
      if (actualName && normalizeName(actualName) !== normalizeName(existing.name)) {
        existing.name = actualName;
        existing.waiverSignedOn = waiverFor(actualName, existing.contact);
      }
      existing.checkedIn = present;
      existing.checkedInAt = present ? (row.checked_in_at as string) : null;
      existing.checkedInBy = present ? (row.checked_in_by as string) : null;
      existing.note = (row.note as string) ?? null;
      existing.firstTimeAnswer = answer;
      existing.broughtBy = broughtBy;
      if (answer !== null) existing.firstTimer = answer;
      continue;
    }
    const name = ((row.name as string) ?? "").trim();
    const contact = ((row.contact as string) ?? "").trim();
    people.set(key, {
      key,
      name: name || "(no name given)",
      contact,
      source: (row.source as CheckinPerson["source"]) ?? "walk-in",
      rsvpCount: 0,
      partySize: 1,
      firstTimer: answer === true,
      firstTimeAnswer: answer,
      broughtBy,
      waiverSignedOn: waiverFor(name, contact),
      checkedIn: present,
      checkedInAt: present ? (row.checked_in_at as string) : null,
      checkedInBy: present ? (row.checked_in_by as string) : null,
      note: (row.note as string) ?? null,
      streakCurrent: 0,
      streakLongest: 0,
    });
  }
  return people;
}

export async function checkinList(request: Request) {
  const access = await gate(request);
  if ("error" in access) return access.error;
  const { db } = access;

  const url = new URL(request.url);
  const now = new Date();
  const picked = checkAdminReadDate(url.searchParams.get("date"), now);
  if (!picked.ok) return json({ error: picked.error }, picked.status);
  const occurrence = occurrenceFor(picked.localDate, now);
  const label = `Run #${occurrence.runNumber}`;
  const writable = checkAdminWriteDate(picked.localDate, now);

  const [rsvpResult, waiverResult, checkinResult, tracking] = await Promise.all([
    db
      .from("rsvps")
      .select("id,name,contact,event_label,party_size,first_timer,created_at")
      .order("created_at", { ascending: false })
      .limit(1000),
    loadSeasonWaivers(db, seasonForRunDate(occurrence.localDate)),
    db.from("run_checkins").select("*").eq("event_id", occurrence.id),
    trackingStatus(db),
  ]);

  if (rsvpResult.error || waiverResult.error || checkinResult.error) {
    return json({ error: "The check-in list could not be loaded. Please try again." }, 503);
  }

  const headcount = tracking === "ready" ? await loadHeadcount(db, occurrence.id) : null;

  const people = mergePeople({
    occurrence,
    rsvps: (rsvpResult.data ?? []) as Row[],
    waivers: (waiverResult.data ?? []) as WaiverRow[],
    checkins: (checkinResult.data ?? []) as Row[],
  });

  // Streaks come from confirmed check-ins at finished runs only, so today's
  // run neither adds to nor breaks anybody's streak while it is still on.
  const runDates = finishedRunDates();
  if (runDates.length > 0 && people.size > 0) {
    const { data: history } = await db
      .from("run_checkins")
      .select("person_key,event_date")
      .eq("status", "present")
      .in("event_date", runDates)
      .in("person_key", Array.from(people.keys()));
    const streaks = summarizeStreaks(
      (history ?? []).map((r) => ({
        personKey: r.person_key as string,
        eventDate: r.event_date as string,
      })),
      runDates,
    );
    for (const person of people.values()) {
      const s = streaks.get(person.key);
      if (!s) continue;
      person.streakCurrent = s.current;
      person.streakLongest = s.longest;
    }
  }

  const list = Array.from(people.values()).sort((a, b) => a.name.localeCompare(b.name));
  const body: CheckinResponse = {
    event: {
      id: occurrence.id,
      runNumber: occurrence.runNumber,
      localDate: occurrence.localDate,
      label,
      status: occurrence.status,
      startUtc: occurrence.startUtc,
      endUtc: occurrence.endUtc,
    },
    people: list,
    totals: {
      expected: list.filter((p) => p.source === "rsvp").length,
      present: list.filter((p) => p.checkedIn).length,
      walkIns: list.filter((p) => p.checkedIn && (p.source === "walk-in" || p.source === "paper"))
        .length,
      missingWaiver: list.filter((p) => p.checkedIn && !p.waiverSignedOn).length,
      notYetIn: list.filter((p) => p.source === "rsvp" && !p.checkedIn).length,
      firstTimers: list.filter(
        (p) =>
          p.checkedIn &&
          (p.firstTimeAnswer === true || (p.firstTimeAnswer === null && p.firstTimer)),
      ).length,
    },
    headcount,
    tracking,
    editable: writable.ok,
    editableReason: writable.ok ? null : writable.error,
  };
  return json(body);
}

/* --------------------------------------------------------------------------
 * Owner: writes. Every write names its run date.
 * ------------------------------------------------------------------------ */

/**
 * Save a paper or walk-in entry.
 *
 * Same contact key and same name: that person is already on this run (for
 * example they scanned), so their row is updated, never duplicated. Their
 * scanned name and time are kept and the paper answers fill in or correct
 * first-time and brought-by.
 *
 * Same contact key but a different name (a family sharing one email): nothing
 * is merged. The owner gets a 409 naming who already holds that contact, and
 * can resend with `sharedContact: true` to add this person as their own row,
 * keyed by name, with the contact kept for follow-up, or with
 * `confirmSame: true` when it is the same person spelled differently.
 *
 * New rows are inserted, never upserted, so a QR scan that lands between our
 * read and write is not overwritten: the insert hits the unique key, we re-read
 * that row and apply the same update path as above.
 */
export async function savePaperEntry(
  db: Db,
  args: {
    occurrence: RunOccurrence;
    input: PaperEntryInput;
    actor: string;
    source: "paper" | "walk-in";
    now?: Date;
  },
): Promise<
  | { ok: true; body: CheckinMutationResponse }
  | { ok: false; status: number; error: string; sharedContactWith?: string }
> {
  const { occurrence, input, actor, source } = args;
  const now = (args.now ?? new Date()).toISOString();
  const failed = {
    ok: false as const,
    status: 503,
    error: "That check-in did not save. Try again.",
  };
  const contactKey = identityKey(input.name, input.contact);
  const personKey = input.sharedContact ? identityKey(input.name, "") : contactKey;

  const extras: Row = {};
  if (input.firstTimer !== null) extras.first_timer = input.firstTimer;
  if (input.broughtBy !== null) extras.brought_by = input.broughtBy;
  const extrasDone = (saved: boolean) => saved || Object.keys(extras).length === 0;

  const readAll = async () => {
    const { data, error } = await db.from("run_checkins").select("*").eq("event_id", occurrence.id);
    return error ? null : ((data ?? []) as Row[]);
  };

  const sameName = (r: Row) => normalizeName(String(r.name ?? "")) === normalizeName(input.name);

  // Returns null to mean "conflict: someone else holds this contact".
  const updateExisting = async (existing: Row) => {
    if (!input.sharedContact && !input.confirmSame && !sameName(existing)) return null;
    const wasPresent = existing.status === "present";
    const patch: Row = {
      contact: (existing.contact as string | null) || input.contact || null,
      status: "present",
      checked_in_at: wasPresent ? existing.checked_in_at : now,
      checked_in_by: wasPresent ? existing.checked_in_by : actor,
      updated_at: now,
      ...(input.note ? { note: input.note } : {}),
      ...extras,
    };
    const result = await writeWithExtrasFallback((withExtras) =>
      db
        .from("run_checkins")
        .update(withExtras ? patch : withoutExtras(patch))
        .eq("event_id", occurrence.id)
        .eq("person_key", personKey)
        .select("id")
        .single(),
    );
    if (result.error) return failed;
    await audit(db, {
      checkin_id: (result.data as Row | null)?.id ?? null,
      event_id: occurrence.id,
      person_key: personKey,
      action: `${source}-update`,
      actor,
      detail: { firstTimer: input.firstTimer, broughtBy: input.broughtBy !== null },
    });
    return {
      ok: true as const,
      body: {
        ok: true as const,
        extrasSaved: extrasDone(result.extrasSaved),
        updatedExisting: true,
      },
    };
  };

  const conflict = (holder: Row) => ({
    ok: false as const,
    status: 409,
    error: `That email or phone is already checked in as ${String(holder.name ?? "someone else")}. If they share it, add this person as their own entry.`,
    sharedContactWith: String(holder.name ?? ""),
  });

  const rows = await readAll();
  if (!rows) return failed;
  const existing = rows.find((r) => r.person_key === personKey);
  if (existing) return (await updateExisting(existing)) ?? conflict(existing);
  if (!input.sharedContact) {
    const holder = rows.find((r) => r.person_key === contactKey);
    if (holder && !sameName(holder)) return conflict(holder);
  }
  const similarName = rows.some((r) => r.person_key !== personKey && sameName(r));

  const row: Row = {
    event_id: occurrence.id,
    event_date: occurrence.localDate,
    person_key: personKey,
    name: input.name,
    contact: input.contact || null,
    source,
    status: "present",
    note: input.note,
    checked_in_at: now,
    checked_in_by: actor,
    updated_at: now,
    ...extras,
  };
  const result = await writeWithExtrasFallback((withExtras) =>
    db
      .from("run_checkins")
      .insert(withExtras ? row : withoutExtras(row))
      .select("id")
      .single(),
  );
  if (result.error?.code === "23505") {
    // Someone scanned in between our read and this insert. Use their row.
    const again = await readAll();
    const raced = again?.find((r) => r.person_key === personKey);
    if (!raced) return failed;
    return (await updateExisting(raced)) ?? conflict(raced);
  }
  if (result.error) return failed;
  await audit(db, {
    checkin_id: (result.data as Row | null)?.id ?? null,
    event_id: occurrence.id,
    person_key: personKey,
    action: input.sharedContact ? `${source}-shared-contact` : source,
    actor,
    detail: { name: input.name, firstTimer: input.firstTimer, broughtBy: input.broughtBy !== null },
  });
  return {
    ok: true,
    body: {
      ok: true,
      extrasSaved: extrasDone(result.extrasSaved),
      ...(similarName ? { similarName: true } : {}),
    },
  };
}

export async function saveHeadcount(
  db: Db,
  args: { occurrence: RunOccurrence; headcount: number; actor: string; now?: Date },
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const { error } = await db.from(HEADCOUNT_TABLE).upsert(
    {
      event_id: args.occurrence.id,
      event_date: args.occurrence.localDate,
      headcount: args.headcount,
      updated_by: args.actor,
      updated_at: (args.now ?? new Date()).toISOString(),
    },
    { onConflict: "event_id" },
  );
  if (!error) return { ok: true };
  if (isMissingTableError(error, HEADCOUNT_TABLE)) {
    return {
      ok: false,
      status: 409,
      error: "Headcount needs the database update before it can be saved.",
    };
  }
  return { ok: false, status: 503, error: "The headcount did not save. Try again." };
}

export async function checkinMutate(request: Request) {
  const access = await gate(request);
  if ("error" in access) return access.error;
  const { db, actor } = access;

  const parsed = await readJsonObject(request, 8_192);
  if (!parsed.ok) return json({ error: "That request could not be read." }, parsed.status);
  const payload = parsed.value;

  const picked = checkAdminWriteDate(payload.date, new Date());
  if (!picked.ok) return json({ error: picked.error }, picked.status);
  const occurrence = occurrenceFor(picked.localDate);

  const trim = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const action = payload.action;

  if (action === "undo") {
    const personKey = trim(payload.personKey, 200);
    if (!personKey) return json({ error: "Missing person." }, 400);
    const { error } = await db
      .from("run_checkins")
      .update({ status: "removed", updated_at: new Date().toISOString() })
      .eq("event_id", occurrence.id)
      .eq("person_key", personKey);
    if (error) return json({ error: "That change did not save. Try again." }, 503);
    await audit(db, { event_id: occurrence.id, person_key: personKey, action: "undo", actor });
    return json({ ok: true, extrasSaved: true } satisfies CheckinMutationResponse);
  }

  if (action === "headcount") {
    const headcount = validHeadcount(payload.headcount);
    if (!headcount.ok) return json({ error: headcount.error }, 400);
    const result = await saveHeadcount(db, { occurrence, headcount: headcount.value, actor });
    if (!result.ok)
      return json({ error: result.error, needsUpdate: result.status === 409 }, result.status);
    return json({ ok: true, extrasSaved: true } satisfies CheckinMutationResponse);
  }

  if (action === "walk-in" || action === "paper") {
    const input = validatePaperEntry(payload);
    if (!input.ok) return json({ error: input.error }, 400);
    const result = await savePaperEntry(db, {
      occurrence,
      input: input.value,
      actor,
      source: action === "paper" ? "paper" : "walk-in",
    });
    if (!result.ok)
      return json(
        {
          error: result.error,
          ...(result.sharedContactWith !== undefined
            ? { sharedContactWith: result.sharedContactWith }
            : {}),
        },
        result.status,
      );
    return json(result.body);
  }

  if (action !== "check-in") return json({ error: "That request could not be read." }, 400);

  // Tapping an RSVP name on the list: same behaviour as before, now pinned to a date.
  const name = trim(payload.name, 80);
  if (!name) return json({ error: "A name is required." }, 400);
  const contact = trim(payload.contact, 254);
  const note = trim(payload.note, 300);
  const personKey = trim(payload.personKey, 200) || identityKey(name, contact);

  const now = new Date().toISOString();
  const { data, error } = await db
    .from("run_checkins")
    .upsert(
      {
        event_id: occurrence.id,
        event_date: occurrence.localDate,
        person_key: personKey,
        name,
        contact: contact || null,
        source: "rsvp",
        status: "present",
        note: note || null,
        checked_in_at: now,
        checked_in_by: actor,
        updated_at: now,
      },
      { onConflict: "event_id,person_key" },
    )
    .select("id")
    .single();

  if (error) return json({ error: "That check-in did not save. Try again." }, 503);

  await audit(db, {
    checkin_id: data?.id ?? null,
    event_id: occurrence.id,
    person_key: personKey,
    action: "check-in",
    actor,
    detail: { name },
  });

  return json({ ok: true, extrasSaved: true } satisfies CheckinMutationResponse);
}

/* --------------------------------------------------------------------------
 * QR self check-in
 *
 * Two ways in, both verified on the server:
 *  - the rotating QR on the organiser's phone (changes every 30 seconds,
 *    works while today's run is on, same as before), and
 *  - the printed trailhead sign: a code derived from the secret and the run
 *    date, accepted only on that date from 06:00 to 10:00 New York time.
 * Either one is swapped on arrival for a 20-minute ticket bound to the date.
 * ------------------------------------------------------------------------ */

function qrSecret(): string | null {
  return process.env["CHECKIN_QR_SECRET"] ?? null;
}

/** Admin-only: the code the QR on the organiser's phone should encode. */
export async function checkinCode(request: Request) {
  const access = await gate(request);
  if ("error" in access) return access.error;

  const secret = qrSecret();
  if (!secret) return json({ error: "Scan check-in is not configured yet." }, 503);

  const { currentCode } = await import("./rotating-code");
  const occurrence = getOccurrence();
  const { code, rotatesAt } = await currentCode(secret);
  return json({
    code,
    rotatesAt: new Date(rotatesAt).toISOString(),
    eventDate: occurrence.localDate,
    runNumber: occurrence.runNumber,
    openToday: occurrence.localDate === nyDateKey() && occurrence.status !== "cancelled",
  });
}

/** How far ahead the owner can print a sign. */
const SIGN_MAX_DAYS_AHEAD = 14;

/** Admin-only: the trailhead sign code for a chosen run date. */
export async function checkinSignCode(request: Request) {
  const access = await gate(request);
  if ("error" in access) return access.error;

  const secret = qrSecret();
  if (!secret) return json({ error: "Scan check-in is not configured yet." }, 503);

  const localDate = parseRunDate(new URL(request.url).searchParams.get("date"));
  if (!localDate) return json({ error: "Pick a Saturday run date." }, 400);
  if (isCancelledRunDate(localDate)) return json({ error: "That run is cancelled." }, 409);
  const today = nyDateKey();
  const ahead = (Date.parse(`${localDate}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 864e5;
  if (ahead < 0) return json({ error: "That run has already happened." }, 409);
  if (ahead > SIGN_MAX_DAYS_AHEAD) return json({ error: "Print the sign closer to the run." }, 409);

  const { dayCode } = await import("./rotating-code");
  const occurrence = occurrenceFor(localDate);
  return json({
    dayCode: await dayCode(secret, localDate),
    localDate,
    runNumber: occurrence.runNumber,
  });
}

/* Basic abuse resistance: a generous per-address limit (many runners can share
 * one carrier or park Wi-Fi address) on top of the code checks. Best effort,
 * per server instance. */
const RATE_WINDOW_MS = 10 * 60_000;
const RATE_MAX = 120;
const rateBuckets = new Map<string, { count: number; reset: number }>();

export function rateLimited(address: string, now = Date.now()): boolean {
  if (rateBuckets.size > 5_000) {
    for (const [key, bucket] of rateBuckets) if (bucket.reset <= now) rateBuckets.delete(key);
  }
  const bucket = rateBuckets.get(address);
  if (!bucket || bucket.reset <= now) {
    rateBuckets.set(address, { count: 1, reset: now + RATE_WINDOW_MS });
    return false;
  }
  bucket.count += 1;
  return bucket.count > RATE_MAX;
}

function clientAddress(request: Request): string {
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

export type SelfReason =
  | "expired"
  | "not-run-day"
  | "outside-window"
  | "invalid"
  | "busy"
  | "unavailable"
  | "confirm";

function refuse(reason: SelfReason, status: number) {
  const messages: Record<SelfReason, string> = {
    expired: "That code has expired. Scan the sign or the code on the screen again.",
    "not-run-day": "There is no run to check in to right now.",
    "outside-window": "The trailhead sign works from 6:00 to 10:00 AM on run day.",
    invalid: "That request could not be read.",
    busy: "Too many tries from this connection. Sign the clipboard and you are still counted.",
    unavailable:
      "Check-in is temporarily unavailable. Sign the clipboard and you are still counted.",
    confirm:
      "We could not confirm this check-in here. Find the person with the clipboard and they will sort it out.",
  };
  return json({ error: messages[reason], reason }, status);
}

type Access =
  | { ok: true; localDate: string; mode: "r" | "d" }
  | { ok: false; reason: SelfReason; status: number };

/**
 * Decide whether this request may check in, and to which run. Pure apart from
 * the HMAC, with an injectable clock, so every branch is tested.
 */
export async function authorizeSelfCheckin(
  secret: string,
  creds: { code?: unknown; dayCode?: unknown; ticket?: unknown },
  now: Date = new Date(),
): Promise<Access> {
  const { verifyCode, verifyDayCode, verifyTicket } = await import("./rotating-code");
  const today = nyDateKey(now);
  const runToday = Boolean(parseRunDate(today)) && !isCancelledRunDate(today);
  // Overlong credentials are refused, never cut down to something that might verify.
  let overlong = false;
  const str = (v: unknown, max: number) => {
    if (typeof v !== "string") return "";
    const t = v.trim();
    if (t.length > max) overlong = true;
    return t.length > max ? "" : t;
  };
  const ticket = str(creds.ticket, CREDENTIAL_MAX.ticket);
  const day = str(creds.dayCode, CREDENTIAL_MAX.dayCode);
  const code = str(creds.code, CREDENTIAL_MAX.code);
  if (overlong) return { ok: false, reason: "invalid", status: 400 };

  if (ticket) {
    const t = await verifyTicket(secret, ticket, now.getTime());
    if (t && t.localDate === today && runToday) return { ok: true, localDate: today, mode: t.mode };
    // Fall through: a fresh code in the same request may still be valid.
  }

  if (day) {
    if (!runToday) return { ok: false, reason: "not-run-day", status: 409 };
    if (!(await verifyDayCode(secret, day, today)))
      return { ok: false, reason: "expired", status: 403 };
    if (!signWindowOpen(today, now)) return { ok: false, reason: "outside-window", status: 409 };
    return { ok: true, localDate: today, mode: "d" };
  }

  if (code) {
    if (!(await verifyCode(secret, code, now.getTime())))
      return { ok: false, reason: "expired", status: 403 };
    // Same rule as before: only while today's run is the current one.
    const occurrence = getOccurrence(now);
    if (occurrence.localDate !== today || occurrence.status === "cancelled") {
      return { ok: false, reason: "not-run-day", status: 409 };
    }
    return { ok: true, localDate: today, mode: "r" };
  }

  return { ok: false, reason: "expired", status: 403 };
}

/**
 * Save a runner's own check-in. Retries are safe: if they are already on the
 * list, nothing about their row changes except filling in a first-time or
 * brought-by answer that was empty. A row the owner removed stays removed.
 *
 * If their email or phone is already on this run under a different name (a
 * family sharing one email), they are not merged into that person: they get
 * their own row keyed by name, with the contact kept for follow-up.
 *
 * `extrasSaved` is false when the first-time / brought-by answers could not be
 * stored (database update pending), so the page can say so.
 */
export async function saveSelfCheckin(
  db: Db,
  args: { occurrence: RunOccurrence; input: SelfCheckinInput; mode: "r" | "d"; now?: Date },
  attempt = 0,
): Promise<{ ok: true; extrasSaved: boolean } | { ok: false; confirm?: true }> {
  const { occurrence, input, mode } = args;
  const now = (args.now ?? new Date()).toISOString();
  const actor = mode === "d" ? "trailhead-sign" : "qr-scan";

  const find = async (key: string) => {
    const { data, error } = await db
      .from("run_checkins")
      .select("*")
      .eq("event_id", occurrence.id)
      .eq("person_key", key)
      .maybeSingle();
    return error
      ? { error: true as const }
      : { error: false as const, row: (data ?? null) as Row | null };
  };

  let personKey = identityKey(input.name, input.contact);
  let found = await find(personKey);
  if (found.error) return { ok: false };
  let sharedContact = false;
  if (
    found.row &&
    normalizeName(String(found.row.name ?? "")) !== normalizeName(input.name) &&
    !personKey.startsWith("n:")
  ) {
    sharedContact = true;
    personKey = identityKey(input.name, "");
    found = await find(personKey);
    if (found.error) return { ok: false };
  }

  if (found.row) {
    const row = found.row;
    // The owner removed this row. Leave it removed and do not tell the
    // runner they are in: send them to the clipboard instead.
    if (row.status !== "present") return { ok: false, confirm: true };
    // Columns missing entirely (migration pending): the answers cannot be stored.
    if (!("first_timer" in row)) return { ok: true, extrasSaved: false };
    const patch: Row = {};
    if (row.first_timer === null) patch.first_timer = input.firstTimer;
    if (row.brought_by === null && input.broughtBy) patch.brought_by = input.broughtBy;
    if (Object.keys(patch).length === 0) return { ok: true, extrasSaved: true };
    const { error } = await db
      .from("run_checkins")
      .update({ ...patch, updated_at: now })
      .eq("event_id", occurrence.id)
      .eq("person_key", personKey);
    return error ? { ok: false } : { ok: true, extrasSaved: true };
  }

  const row: Row = {
    event_id: occurrence.id,
    event_date: occurrence.localDate,
    person_key: personKey,
    name: input.name,
    contact: input.contact,
    source: "self",
    status: "present",
    checked_in_at: now,
    checked_in_by: actor,
    updated_at: now,
    first_timer: input.firstTimer,
    brought_by: input.broughtBy,
  };
  const result = await writeWithExtrasFallback((withExtras) =>
    db
      .from("run_checkins")
      .insert(withExtras ? row : withoutExtras(row))
      .select("id")
      .single(),
  );
  if (result.error) {
    // Two taps raced and the other one won. Go through the existing-row path
    // once so their answers are filled in and the result is honest.
    if (result.error.code === "23505" && attempt === 0) return saveSelfCheckin(db, args, 1);
    return { ok: false };
  }
  await audit(db, {
    checkin_id: (result.data as Row | null)?.id ?? null,
    event_id: occurrence.id,
    person_key: personKey,
    action: sharedContact ? "self-checkin-shared-contact" : "self-checkin",
    actor,
    detail: { firstTimer: input.firstTimer, broughtBy: input.broughtBy !== null },
  });
  return { ok: true, extrasSaved: result.extrasSaved };
}

/** What the runner's phone is told after a successful save. No contact, no other people. */
export function selfCheckinSuccess(
  input: SelfCheckinInput,
  occurrence: RunOccurrence,
  extrasSaved: boolean,
) {
  return {
    ok: true as const,
    firstName: input.name.split(" ")[0],
    runNumber: occurrence.runNumber,
    firstTimer: input.firstTimer,
    /** False when attendance saved but the first-time / brought-by answers did not. */
    answersSaved: extrasSaved,
  };
}

/** Public: a runner scanning the rotating QR or the trailhead sign. */
export async function selfCheckin(request: Request) {
  if (rateLimited(clientAddress(request))) return refuse("busy", 429);

  const secret = qrSecret();
  if (!secret)
    return json({ error: "Scan check-in is not set up yet.", reason: "unavailable" }, 503);

  const parsed = await readJsonObject(request);
  if (!parsed.ok) return refuse("invalid", parsed.status);
  const payload = parsed.value;
  const { issueTicket } = await import("./rotating-code");

  // On arrival the page swaps the scanned code for a 20-minute ticket.
  if ("claim" in payload) {
    const claim = validateClaim(payload);
    if (!claim.ok) return refuse("invalid", 400);
    const access = await authorizeSelfCheckin(secret, claim.value);
    if (!access.ok) return refuse(access.reason, access.status);
    const occurrence = occurrenceFor(access.localDate);
    return json({
      ticket: await issueTicket(secret, access.localDate, access.mode),
      runNumber: occurrence.runNumber,
    });
  }

  const input = validateSelfCheckin(payload);
  if (!input.ok) return json({ error: input.error, reason: "invalid" }, 400);

  const access = await authorizeSelfCheckin(secret, payload);
  if (!access.ok) return refuse(access.reason, access.status);

  let db: SupabaseClient;
  try {
    db = await database();
  } catch {
    return refuse("unavailable", 503);
  }

  const occurrence = occurrenceFor(access.localDate);
  const saved = await saveSelfCheckin(db, { occurrence, input: input.value, mode: access.mode });
  if (!saved.ok && saved.confirm) return refuse("confirm", 409);
  if (!saved.ok)
    return json(
      {
        error: "That check-in did not save. Try again, or sign the clipboard.",
        reason: "unavailable",
      },
      503,
    );

  return json(selfCheckinSuccess(input.value, occurrence, saved.extrasSaved));
}
