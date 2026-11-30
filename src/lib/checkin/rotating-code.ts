/**
 * Rotating check-in code.
 *
 * The organiser's phone shows a QR that changes every 30 seconds. The code is
 * derived from a server-only secret and the current time window, so a photo of
 * the QR is useless a minute later and nobody can check in from home.
 *
 * Nothing is stored: the server recomputes the expected code on arrival.
 */

export const CODE_WINDOW_MS = 30_000;
/** How many past windows still verify, covering slow scans and clock drift. */
export const CODE_TOLERANCE_WINDOWS = 3;

function windowIndex(now: number): number {
  return Math.floor(now / CODE_WINDOW_MS);
}

async function hmac(secret: string, message: string): Promise<Uint8Array> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return new Uint8Array(sig);
}

/** Uppercase base32-ish characters, easy to read and URL safe. Eight by default. */
function encode(bytes: Uint8Array, length = 8): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < length; i++) out += alphabet[bytes[i]! % alphabet.length];
  return out;
}

/** Constant-time-ish string compare so a wrong code does not leak timing. */
function same(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function codeForWindow(secret: string, index: number): Promise<string> {
  return encode(await hmac(secret, `gryt-checkin:${index}`));
}

export type RotatingCode = {
  code: string;
  /** When this code stops being the current one (ms epoch). */
  rotatesAt: number;
};

export async function currentCode(secret: string, now = Date.now()): Promise<RotatingCode> {
  const index = windowIndex(now);
  return { code: await codeForWindow(secret, index), rotatesAt: (index + 1) * CODE_WINDOW_MS };
}

/** True when `code` matches the current window or one of the recent ones. */
export async function verifyCode(secret: string, code: string, now = Date.now()): Promise<boolean> {
  const candidate = code.trim().toUpperCase();
  if (!/^[A-Z2-9]{8}$/.test(candidate)) return false;
  const index = windowIndex(now);
  for (let back = 0; back <= CODE_TOLERANCE_WINDOWS; back++) {
    if (candidate === (await codeForWindow(secret, index - back))) return true;
  }
  return false;
}

/**
 * Trailhead sign code. Printed the night before and taped up, so many people
 * can scan at once without the organiser's phone. It is derived from the
 * secret and the run date only, so it is a different code every Saturday and
 * the server never accepts it on any other date. The open window (06:00 to
 * 10:00 New York time) is enforced by the caller, see run-dates.ts.
 */
export const DAY_CODE_LENGTH = 16;

export async function dayCode(secret: string, localDate: string): Promise<string> {
  return encode(await hmac(secret, `gryt-day:${localDate}`), DAY_CODE_LENGTH);
}

/** True only when `code` is the sign code for exactly `localDate`. */
export async function verifyDayCode(
  secret: string,
  code: string,
  localDate: string,
): Promise<boolean> {
  const candidate = code.trim().toUpperCase();
  if (!/^[A-Z2-9]{16}$/.test(candidate)) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(localDate)) return false;
  return same(candidate, await dayCode(secret, localDate));
}

/**
 * Arrival ticket. Scanning a fresh code on arrival swaps it for a ticket that
 * lasts long enough to type a name with cold hands, so a slow typist is not
 * turned away once the QR on screen has moved on. The ticket is bound to the
 * run date and to how it was opened (r = rotating QR, d = trailhead sign).
 */
export const TICKET_TTL_MS = 20 * 60_000;

export type TicketMode = "r" | "d";

function hex(bytes: Uint8Array): string {
  return Array.from(bytes.slice(0, 16), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function issueTicket(
  secret: string,
  localDate: string,
  mode: TicketMode,
  now = Date.now(),
): Promise<string> {
  return `${now}.${localDate}.${mode}.${hex(await hmac(secret, `gryt-ticket:${now}:${localDate}:${mode}`))}`;
}

/** The ticket's run date and mode when it is genuine and fresh, otherwise null. */
export async function verifyTicket(
  secret: string,
  ticket: string,
  now = Date.now(),
): Promise<{ localDate: string; mode: TicketMode } | null> {
  const match = /^(\d{13})\.(\d{4}-\d{2}-\d{2})\.([rd])\.([0-9a-f]{32})$/.exec(ticket.trim());
  if (!match) return null;
  const issued = Number(match[1]);
  if (issued > now + 60_000 || now - issued > TICKET_TTL_MS) return null;
  const localDate = match[2]!;
  const mode = match[3] as TicketMode;
  const expected = hex(await hmac(secret, `gryt-ticket:${issued}:${localDate}:${mode}`));
  return same(match[4]!, expected) ? { localDate, mode } : null;
}
