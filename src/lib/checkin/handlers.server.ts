import type { SupabaseClient } from "@supabase/supabase-js";
import { isAdminEmail } from "@/lib/admin/allowlist";
import { getOccurrence, nyDateKey, occurrenceFor, type RunOccurrence } from "@/lib/run-schedule";
import { finishedRunDates, summarizeStreaks } from "@/lib/streaks";
import { identityKey, normalizeEmail, normalizeName } from "./identity";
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
  readJsonObject,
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

  // RSVPs are matched by event label when present, otherwise by the nine days
  // leading into the run — that covers the whole sign-up window for this week.
  const windowStart = new Date(new Date(occurrence.startUtc).getTime() - 9 * 864e5).toISOString();

  const [rsvpResult, waiverResult, checkinResult, tracking] = await Promise.all([
    db
      .from("rsvps")
      .select("id,name,contact,event_label,party_size,first_timer,created_at")
      .order("created_at", { ascending: false })
      .limit(1000),
    db
      .from("waiver_signatures")
      .select("full_name,email,signed_on")
      .order("signed_on", { ascending: false })
      .limit(2000),
    db.from("run_checkins").select("*").eq("event_id", occurrence.id),
    trackingStatus(db),
  ]);

  if (rsvpResult.error || waiverResult.error || checkinResult.error) {
    return json({ error: "The check-in list could not be loaded. Please try again." }, 503);
  }

  const headcount = tracking === "ready" ? await loadHeadcount(db, occurrence.id) : null;

  const waiverByEmail = new Map<string, string>();
  const waiverByName = new Map<string, string>();
  for (const row of waiverResult.data ?? []) {
    const email = normalizeEmail((row.email as string) ?? "");
    const name = normalizeName((row.full_name as string) ?? "");
    if (email && !waiverByEmail.has(email)) waiverByEmail.set(email, row.signed_on as string);
    if (name && !waiverByName.has(name)) waiverByName.set(name, row.signed_on as string);
  }

  const people = new Map<string, CheckinPerson>();

  for (const row of rsvpResult.data ?? []) {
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
      waiverSignedOn:
        waiverByEmail.get(normalizeEmail(contact)) ?? waiverByName.get(normalizeName(name)) ?? null,
      checkedIn: false,
      checkedInAt: null,
      checkedInBy: null,
      note: null,
      streakCurrent: 0,
      streakLongest: 0,
    });
  }

  for (const row of checkinResult.data ?? []) {
    const key = row.person_key as string;
    const present = (row.status as string) === "present";
    const answer = typeof row.first_timer === "boolean" ? (row.first_timer as boolean) : null;
    const broughtBy =
      typeof row.brought_by === "string" && row.brought_by ? (row.brought_by as string) : null;
    const existing = people.get(key);
    if (existing) {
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
      waiverSignedOn:
        waiverByEmail.get(normalizeEmail(contact)) ?? waiverByName.get(normalizeName(name)) ?? null,
      checkedIn: present,
      checkedInAt: present ? (row.checked_in_at as string) : null,
      checkedInBy: present ? (row.checked_in_by as string) : null,
      note: (row.note as string) ?? null,
      streakCurrent: 0,
      streakLongest: 0,
    });
  }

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
 * Save a paper or walk-in entry. When the same person (same contact key) is
 * already on this run, the existing row is updated, never duplicated: their
 * scanned name and time are kept and the paper answers fill in or correct
 * first-time and brought-by.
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
  { ok: true; body: CheckinMutationResponse } | { ok: false; status: number; error: string }
> {
  const { occurrence, input, actor, source } = args;
  const now = (args.now ?? new Date()).toISOString();
  const personKey = identityKey(input.name, input.contact);

  const { data: rows, error: readError } = await db
    .from("run_checkins")
    .select("*")
    .eq("event_id", occurrence.id);
  if (readError) return { ok: false, status: 503, error: "That check-in did not save. Try again." };

  const existing = (rows ?? []).find((r: Row) => r.person_key === personKey) as Row | undefined;
  const similarName =
    !existing &&
    (rows ?? []).some(
      (r: Row) =>
        r.person_key !== personKey &&
        normalizeName(String(r.name ?? "")) === normalizeName(input.name),
    );

  const extras: Row = {};
  if (input.firstTimer !== null) extras.first_timer = input.firstTimer;
  if (input.broughtBy !== null) extras.brought_by = input.broughtBy;

  if (existing) {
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
    if (result.error)
      return { ok: false, status: 503, error: "That check-in did not save. Try again." };
    await audit(db, {
      checkin_id: (result.data as Row | null)?.id ?? null,
      event_id: occurrence.id,
      person_key: personKey,
      action: `${source}-update`,
      actor,
      detail: { firstTimer: input.firstTimer, broughtBy: input.broughtBy !== null },
    });
    return {
      ok: true,
      body: {
        ok: true,
        extrasSaved: result.extrasSaved || Object.keys(extras).length === 0,
        updatedExisting: true,
      },
    };
  }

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
      .upsert(withExtras ? row : withoutExtras(row), { onConflict: "event_id,person_key" })
      .select("id")
      .single(),
  );
  if (result.error)
    return { ok: false, status: 503, error: "That check-in did not save. Try again." };
  await audit(db, {
    checkin_id: (result.data as Row | null)?.id ?? null,
    event_id: occurrence.id,
    person_key: personKey,
    action: source,
    actor,
    detail: { name: input.name, firstTimer: input.firstTimer, broughtBy: input.broughtBy !== null },
  });
  return {
    ok: true,
    body: {
      ok: true,
      extrasSaved: result.extrasSaved || Object.keys(extras).length === 0,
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
    if (!result.ok) return json({ error: result.error }, result.status);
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
  | "unavailable";

function refuse(reason: SelfReason, status: number) {
  const messages: Record<SelfReason, string> = {
    expired: "That code has expired. Scan the sign or the code on the screen again.",
    "not-run-day": "There is no run to check in to right now.",
    "outside-window": "The trailhead sign works from 6:00 to 10:00 AM on run day.",
    invalid: "That request could not be read.",
    busy: "Too many tries from this connection. Sign the clipboard and you are still counted.",
    unavailable:
      "Check-in is temporarily unavailable. Sign the clipboard and you are still counted.",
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
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

  const ticket = str(creds.ticket, 80);
  if (ticket) {
    const t = await verifyTicket(secret, ticket, now.getTime());
    if (t && t.localDate === today && runToday) return { ok: true, localDate: today, mode: t.mode };
    // Fall through: a fresh code in the same request may still be valid.
  }

  const day = str(creds.dayCode, 32);
  if (day) {
    if (!runToday) return { ok: false, reason: "not-run-day", status: 409 };
    if (!(await verifyDayCode(secret, day, today)))
      return { ok: false, reason: "expired", status: 403 };
    if (!signWindowOpen(today, now)) return { ok: false, reason: "outside-window", status: 409 };
    return { ok: true, localDate: today, mode: "d" };
  }

  const code = str(creds.code, 16);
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
 */
export async function saveSelfCheckin(
  db: Db,
  args: { occurrence: RunOccurrence; input: SelfCheckinInput; mode: "r" | "d"; now?: Date },
): Promise<{ ok: true; extrasSaved: boolean } | { ok: false }> {
  const { occurrence, input, mode } = args;
  const now = (args.now ?? new Date()).toISOString();
  const personKey = identityKey(input.name, input.contact);
  const actor = mode === "d" ? "trailhead-sign" : "qr-scan";

  const { data: existing, error: readError } = await db
    .from("run_checkins")
    .select("*")
    .eq("event_id", occurrence.id)
    .eq("person_key", personKey)
    .maybeSingle();
  if (readError) return { ok: false };

  if (existing) {
    const row = existing as Row;
    if (row.status !== "present") return { ok: true, extrasSaved: true };
    const patch: Row = {};
    if (row.first_timer === null) patch.first_timer = input.firstTimer;
    if (row.brought_by === null && input.broughtBy) patch.brought_by = input.broughtBy;
    // Columns missing entirely (migration pending): nothing extra to store.
    if (!("first_timer" in row)) return { ok: true, extrasSaved: false };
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
    // Two taps raced and the other one won: they are checked in.
    if (result.error.code === "23505") return { ok: true, extrasSaved: result.extrasSaved };
    return { ok: false };
  }
  await audit(db, {
    checkin_id: (result.data as Row | null)?.id ?? null,
    event_id: occurrence.id,
    person_key: personKey,
    action: "self-checkin",
    actor,
    detail: { firstTimer: input.firstTimer, broughtBy: input.broughtBy !== null },
  });
  return { ok: true, extrasSaved: result.extrasSaved };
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
  if (payload.claim === true) {
    const access = await authorizeSelfCheckin(secret, {
      code: payload.code,
      dayCode: payload.dayCode,
    });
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
  if (!saved.ok)
    return json(
      {
        error: "That check-in did not save. Try again, or sign the clipboard.",
        reason: "unavailable",
      },
      503,
    );

  return json({
    ok: true,
    firstName: input.value.name.split(" ")[0],
    runNumber: occurrence.runNumber,
    firstTimer: input.value.firstTimer,
  });
}
