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

/** Read a JSON object body with a hard size cap. Arrays, null and junk are refused. */
export async function readJsonObject(
  request: Request,
  maxBytes = MAX_BODY_BYTES,
): Promise<{ ok: true; value: Record<string, unknown> } | { ok: false; status: 400 | 413 }> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > maxBytes) return { ok: false, status: 413 };
  let text: string;
  try {
    text = await request.text();
  } catch {
    return { ok: false, status: 400 };
  }
  if (new TextEncoder().encode(text).length > maxBytes) return { ok: false, status: 413 };
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, status: 400 };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
    return { ok: false, status: 400 };
  return { ok: true, value: parsed as Record<string, unknown> };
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
  "claim",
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
  for (const key of ["code", "dayCode", "ticket"] as const) {
    if (body[key] !== undefined && body[key] !== null && typeof body[key] !== "string") {
      return { ok: false, error: "That request could not be read." };
    }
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
    },
  };
}

export function validHeadcount(value: unknown): FieldResult<number> {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > 1000) {
    return { ok: false, error: "Headcount should be a whole number from 0 to 1000." };
  }
  return { ok: true, value };
}
