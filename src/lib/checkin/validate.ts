// Input rules for the check-in endpoints. Pure, so every rule is unit tested.
// Values are trimmed and whitespace collapsed; anything too long is rejected
// rather than silently cut, so nobody is checked in under a mangled name.

export const MAX_BODY_BYTES = 4_096;
export const NAME_MAX = 80;
export const CONTACT_MAX = 254;
export const BROUGHT_BY_MAX = 80;
export const NOTE_MAX = 300;

// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f]/;

export function cleanText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  return value.replace(/\s+/g, " ").trim();
}

export type FieldResult<T> = { ok: true; value: T } | { ok: false; error: string };

export function validName(value: unknown): FieldResult<string> {
  const v = cleanText(value);
  if (v === null || v.length < 2) return { ok: false, error: "Please type your name." };
  if (v.length > NAME_MAX || CONTROL.test(v))
    return { ok: false, error: "That name looks too long." };
  return { ok: true, value: v };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_CHARS = /^[+()\-.\s\d]+(?:\s*(?:x|ext\.?)\s*\d{1,6})?$/i;

/** An email address or a phone number with 7 to 15 digits. */
export function validContact(value: unknown, required: boolean): FieldResult<string> {
  const v = cleanText(value) ?? "";
  if (!v) {
    return required
      ? { ok: false, error: "Please add an email or phone number." }
      : { ok: true, value: "" };
  }
  if (v.length > CONTACT_MAX || CONTROL.test(v)) {
    return { ok: false, error: "That email or phone looks too long." };
  }
  if (v.includes("@")) {
    return EMAIL.test(v)
      ? { ok: true, value: v }
      : { ok: false, error: "That email does not look right." };
  }
  const main = v.replace(/\s*(?:x|ext\.?)\s*\d{1,6}$/i, "");
  const count = main.replace(/\D/g, "").length;
  if (PHONE_CHARS.test(v) && count >= 7 && count <= 15) return { ok: true, value: v };
  return { ok: false, error: "Please add an email or phone number." };
}

export function validBroughtBy(value: unknown): FieldResult<string | null> {
  if (value === undefined || value === null) return { ok: true, value: null };
  const v = cleanText(value);
  if (v === null) return { ok: false, error: "That answer could not be read." };
  if (!v) return { ok: true, value: null };
  if (v.length > BROUGHT_BY_MAX || CONTROL.test(v)) {
    return { ok: false, error: 'Keep "who brought you" short.' };
  }
  return { ok: true, value: v };
}

/** true / false, or null when the question was not answered (paper only). */
export function validFirstTimer(value: unknown, required: boolean): FieldResult<boolean | null> {
  if (value === true || value === false) return { ok: true, value };
  if (!required && (value === undefined || value === null)) return { ok: true, value: null };
  return { ok: false, error: 'Tap Yes or No for "First time with GRYT?".' };
}

/**
 * Read a JSON object body with a hard size cap. The body is streamed and the
 * read is cancelled as soon as it passes the cap, so a missing or false
 * Content-Length cannot make the server buffer more than `maxBytes`.
 * Arrays, null and junk are refused.
 */
export async function readJsonObject(
  request: Request,
  maxBytes = MAX_BODY_BYTES,
): Promise<{ ok: true; value: Record<string, unknown> } | { ok: false; status: 400 | 413 }> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > maxBytes) return { ok: false, status: 413 };
  const bytes: Uint8Array[] = [];
  let total = 0;
  if (request.body) {
    const reader = request.body.getReader();
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel().catch(() => {});
          return { ok: false, status: 413 };
        }
        bytes.push(value);
      }
    } catch {
      return { ok: false, status: 400 };
    }
  }
  const joined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of bytes) {
    joined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(joined));
  } catch {
    return { ok: false, status: 400 };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
    return { ok: false, status: 400 };
  return { ok: true, value: parsed as Record<string, unknown> };
}

/** Longest credential of each kind the server will look at. Longer is refused, never cut. */
export const CREDENTIAL_MAX = { code: 16, dayCode: 32, ticket: 96 } as const;
type CredentialKey = keyof typeof CREDENTIAL_MAX;

function credentialsOk(body: Record<string, unknown>, keys: readonly CredentialKey[]): boolean {
  for (const key of keys) {
    const v = body[key];
    if (v === undefined || v === null) continue;
    if (typeof v !== "string" || v.length === 0 || v.length > CREDENTIAL_MAX[key]) return false;
  }
  return true;
}

export type ClaimInput = { code?: string; dayCode?: string };

/** The claim request swaps a scanned code for a ticket. Only these keys, nothing else. */
export function validateClaim(body: Record<string, unknown>): FieldResult<ClaimInput> {
  const bad = { ok: false as const, error: "That request could not be read." };
  for (const key of Object.keys(body)) {
    if (key !== "claim" && key !== "code" && key !== "dayCode") return bad;
  }
  if (body.claim !== true) return bad;
  if (!credentialsOk(body, ["code", "dayCode"])) return bad;
  const code = typeof body.code === "string" ? body.code : undefined;
  const dayCode = typeof body.dayCode === "string" ? body.dayCode : undefined;
  if (!code && !dayCode) return bad;
  return { ok: true, value: { ...(code ? { code } : {}), ...(dayCode ? { dayCode } : {}) } };
}

export type SelfCheckinInput = {
  name: string;
  contact: string;
  firstTimer: boolean;
  broughtBy: string | null;
};

const SELF_KEYS = new Set([
  "code",
  "dayCode",
  "ticket",
  "name",
  "contact",
  "firstTimer",
  "broughtBy",
]);

/** Validate the runner's form. Unknown fields are refused. */
export function validateSelfCheckin(body: Record<string, unknown>): FieldResult<SelfCheckinInput> {
  for (const key of Object.keys(body)) {
    if (!SELF_KEYS.has(key)) return { ok: false, error: "That request could not be read." };
  }
  if (!credentialsOk(body, ["code", "dayCode", "ticket"])) {
    return { ok: false, error: "That request could not be read." };
  }
  const name = validName(body.name);
  if (!name.ok) return name;
  const contact = validContact(body.contact, true);
  if (!contact.ok) return contact;
  const firstTimer = validFirstTimer(body.firstTimer, true);
  if (!firstTimer.ok) return firstTimer;
  const broughtBy = validBroughtBy(body.broughtBy);
  if (!broughtBy.ok) return broughtBy;
  return {
    ok: true,
    value: {
      name: name.value,
      contact: contact.value,
      firstTimer: firstTimer.value as boolean,
      broughtBy: broughtBy.value,
    },
  };
}

export type PaperEntryInput = {
  name: string;
  contact: string;
  firstTimer: boolean | null;
  broughtBy: string | null;
  note: string | null;
  /** Owner confirmed this is a different person who shares an email or phone. */
  sharedContact: boolean;
  /** Owner confirmed this is the same person already on the list under another spelling. */
  confirmSame: boolean;
};

/** Validate an owner's paper or walk-in entry. Contact and first-time are optional. */
export function validatePaperEntry(body: Record<string, unknown>): FieldResult<PaperEntryInput> {
  const name = validName(body.name);
  if (!name.ok) return { ok: false, error: "A name is required." };
  const contact = validContact(body.contact, false);
  if (!contact.ok) return contact;
  const firstTimer = validFirstTimer(body.firstTimer, false);
  if (!firstTimer.ok) return firstTimer;
  const broughtBy = validBroughtBy(body.broughtBy);
  if (!broughtBy.ok) return broughtBy;
  const note = cleanText(body.note) ?? "";
  if (note.length > NOTE_MAX) return { ok: false, error: "That note is too long." };
  return {
    ok: true,
    value: {
      name: name.value,
      contact: contact.value,
      firstTimer: firstTimer.value,
      broughtBy: broughtBy.value,
      note: note || null,
      sharedContact: body.sharedContact === true,
      confirmSame: body.confirmSame === true && body.sharedContact !== true,
    },
  };
}

export function validHeadcount(value: unknown): FieldResult<number> {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > 1000) {
    return { ok: false, error: "Headcount should be a whole number from 0 to 1000." };
  }
  return { ok: true, value };
}
