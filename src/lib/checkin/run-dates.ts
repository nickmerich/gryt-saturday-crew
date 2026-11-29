// Date rules for Saturday check-in. Pure functions with an injectable clock so
// the 08:30 rollover, the trailhead sign window and late paper entry can be
// tested in both EST and EDT.
import { RUN_EXCEPTIONS, SKIPPED_RUN_DATES, getOccurrence, nyDateKey } from "@/lib/run-schedule";

/** The printed trailhead sign works from 06:00 to 10:00 New York time on the run date. */
export const SIGN_OPEN_MINUTES = 6 * 60;
export const SIGN_CLOSE_MINUTES = 10 * 60;
/** How far back the owner can still type paper names in. */
export const PAPER_ENTRY_MAX_DAYS = 60;

/** Strict YYYY-MM-DD that is a real calendar date and a Saturday. */
export function parseRunDate(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d)
    return null;
  if (date.getUTCDay() !== 6) return null;
  return value;
}

export function isCancelledRunDate(localDate: string): boolean {
  return SKIPPED_RUN_DATES.includes(localDate) || RUN_EXCEPTIONS[localDate]?.status === "cancelled";
}

/** Minutes since midnight, New York wall clock. */
export function nyMinutes(now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(now);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0) % 24;
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return hour * 60 + minute;
}

function addDays(localDate: string, days: number): string {
  const [y, m, d] = localDate.split("-").map(Number);
  const date = new Date(Date.UTC(y!, m! - 1, d!));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function daysBetween(a: string, b: string): number {
  const toMs = (s: string) => {
    const [y, m, d] = s.split("-").map(Number);
    return Date.UTC(y!, m! - 1, d!);
  };
  return Math.round((toMs(b) - toMs(a)) / 864e5);
}

/**
 * The run the owner page opens on. On a Saturday that has a run, it stays on
 * that Saturday all day (so paper names typed at 9:15 land on this morning's
 * run, not next week's). Otherwise it is the next run that is not cancelled.
 */
export function adminDefaultRunDate(now: Date = new Date()): string {
  const today = nyDateKey(now);
  if (parseRunDate(today) && !isCancelledRunDate(today)) return today;
  return getOccurrence(now).localDate;
}

/** The default run plus the previous few Saturdays, newest first. */
export function recentRunDates(count = 5, now: Date = new Date()): string[] {
  const first = adminDefaultRunDate(now);
  const out = [first];
  let cursor = first;
  // If the default is a future run, also offer the most recent past Saturday.
  while (out.length < count) {
    cursor = addDays(cursor, -7);
    out.push(cursor);
  }
  return out;
}

export type RunDateCheck =
  | { ok: true; localDate: string }
  | { ok: false; status: 400 | 409; error: string };

/** Validate a date the owner wants to read. Any real Saturday is fine. */
export function checkAdminReadDate(value: unknown, now: Date = new Date()): RunDateCheck {
  if (value === null || value === undefined || value === "") {
    return { ok: true, localDate: adminDefaultRunDate(now) };
  }
  const localDate = parseRunDate(value);
  if (!localDate) return { ok: false, status: 400, error: "Pick a Saturday run date." };
  return { ok: true, localDate };
}

/**
 * Validate a date the owner wants to write to. The default run (today, or the
 * next one for pre-run check-ins) and any past Saturday in the last 60 days
 * are allowed. Cancelled dates and other future dates are not.
 */
export function checkAdminWriteDate(value: unknown, now: Date = new Date()): RunDateCheck {
  const read = checkAdminReadDate(value, now);
  if (!read.ok) return read;
  const { localDate } = read;
  if (isCancelledRunDate(localDate)) {
    return { ok: false, status: 409, error: "That run is cancelled. Nothing to check in." };
  }
  const today = nyDateKey(now);
  const defaultDate = adminDefaultRunDate(now);
  if (localDate === defaultDate) return read;
  const age = daysBetween(localDate, today);
  if (age < 0) return { ok: false, status: 409, error: "That run has not happened yet." };
  if (age > PAPER_ENTRY_MAX_DAYS) {
    return { ok: false, status: 409, error: "That run is too far back to edit here." };
  }
  return read;
}

/** True while the printed trailhead sign is accepted for `localDate`. */
export function signWindowOpen(localDate: string, now: Date = new Date()): boolean {
  if (!parseRunDate(localDate) || isCancelledRunDate(localDate)) return false;
  if (nyDateKey(now) !== localDate) return false;
  const minutes = nyMinutes(now);
  return minutes >= SIGN_OPEN_MINUTES && minutes < SIGN_CLOSE_MINUTES;
}
