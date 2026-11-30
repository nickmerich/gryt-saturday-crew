import { describe, expect, test } from "bun:test";
import {
  CREDENTIAL_MAX,
  readJsonObject,
  validateClaim,
  validContact,
  validHeadcount,
  validatePaperEntry,
  validateSelfCheckin,
} from "../src/lib/checkin/validate";

const ok = { name: "Sample Runner", contact: "sample@example.com", firstTimer: true };

describe("runner form validation", () => {
  test("accepts a full form and trims spaces", () => {
    const r = validateSelfCheckin({
      ...ok,
      name: "  Sample   Runner ",
      broughtBy: "  Test Friend ",
    });
    expect(r).toEqual({
      ok: true,
      value: {
        name: "Sample Runner",
        contact: "sample@example.com",
        firstTimer: true,
        broughtBy: "Test Friend",
      },
    });
  });

  test("first time is required and must be a real boolean", () => {
    expect(validateSelfCheckin({ name: ok.name, contact: ok.contact }).ok).toBe(false);
    expect(validateSelfCheckin({ ...ok, firstTimer: "yes" }).ok).toBe(false);
    expect(validateSelfCheckin({ ...ok, firstTimer: false }).ok).toBe(true);
  });

  test("brought by is optional, empty becomes null, too long is refused", () => {
    expect(validateSelfCheckin({ ...ok, broughtBy: "" })).toMatchObject({
      ok: true,
      value: { broughtBy: null },
    });
    expect(validateSelfCheckin({ ...ok, broughtBy: "x".repeat(81) }).ok).toBe(false);
    expect(validateSelfCheckin({ ...ok, broughtBy: 42 }).ok).toBe(false);
  });

  test("long names are refused, not cut", () => {
    expect(validateSelfCheckin({ ...ok, name: "a".repeat(81) }).ok).toBe(false);
    expect(validateSelfCheckin({ ...ok, name: "A" }).ok).toBe(false);
  });

  test("unknown fields and wrong types are refused", () => {
    expect(validateSelfCheckin({ ...ok, isAdmin: true }).ok).toBe(false);
    expect(validateSelfCheckin({ ...ok, ticket: 123 }).ok).toBe(false);
  });

  test("contact must be an email or a phone number", () => {
    expect(validContact("sample@example.com", true).ok).toBe(true);
    expect(validContact("(412) 555-0100", true).ok).toBe(true);
    expect(validContact("+1 412 555 0100 ext 22", true).ok).toBe(true);
    expect(validContact("abc", true).ok).toBe(false);
    expect(validContact("not@email", true).ok).toBe(false);
    expect(validContact("", true).ok).toBe(false);
    expect(validContact("", false)).toEqual({ ok: true, value: "" });
  });
});

describe("paper entry validation", () => {
  test("only name is required; first time may be unanswered", () => {
    expect(validatePaperEntry({ name: "Sample Walker" })).toEqual({
      ok: true,
      value: {
        name: "Sample Walker",
        contact: "",
        firstTimer: null,
        broughtBy: null,
        note: null,
        sharedContact: false,
        confirmSame: false,
      },
    });
    expect(validatePaperEntry({ name: "" }).ok).toBe(false);
    expect(validatePaperEntry({ name: "Sample Walker", contact: "zz" }).ok).toBe(false);
  });

  test("headcount must be a whole number 0 to 1000", () => {
    expect(validHeadcount(50).ok).toBe(true);
    expect(validHeadcount(-1).ok).toBe(false);
    expect(validHeadcount(2.5).ok).toBe(false);
    expect(validHeadcount("50").ok).toBe(false);
    expect(validHeadcount(1001).ok).toBe(false);
  });
});

describe("request body", () => {
  const req = (body: string, headers: Record<string, string> = {}) =>
    new Request("https://example.test/api", { method: "POST", body, headers });

  test("null, arrays and junk are refused", async () => {
    expect(await readJsonObject(req("null"))).toEqual({ ok: false, status: 400 });
    expect(await readJsonObject(req("[]"))).toEqual({ ok: false, status: 400 });
    expect(await readJsonObject(req("{bad"))).toEqual({ ok: false, status: 400 });
  });

  test("oversized bodies are refused", async () => {
    expect(await readJsonObject(req(JSON.stringify({ name: "x".repeat(5000) })))).toEqual({
      ok: false,
      status: 413,
    });
  });

  test("a normal object passes", async () => {
    expect(await readJsonObject(req('{"name":"Sample Runner"}'))).toEqual({
      ok: true,
      value: { name: "Sample Runner" },
    });
  });
});

describe("streamed body cap", () => {
  test("an undeclared chunked body over the cap is refused and the read is cancelled", async () => {
    let cancelled = false;
    let pulled = 0;
    const chunk = new TextEncoder().encode("x".repeat(1024));
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulled += 1;
        controller.enqueue(chunk); // never ends on its own
      },
      cancel() {
        cancelled = true;
      },
    });
    const request = new Request("https://example.test/api", {
      method: "POST",
      body: stream,
      // @ts-expect-error duplex is required for stream bodies in fetch implementations
      duplex: "half",
    });
    expect(request.headers.get("content-length")).toBeNull();
    expect(await readJsonObject(request)).toEqual({ ok: false, status: 413 });
    expect(cancelled).toBe(true);
    expect(pulled).toBeLessThan(10);
  });

  test("a body just under the cap is read", async () => {
    const value = "a".repeat(4096 - 12);
    const request = new Request("https://example.test/api", {
      method: "POST",
      body: JSON.stringify({ v: value }),
    });
    expect(await readJsonObject(request)).toMatchObject({ ok: true });
  });
});

describe("claim and submit schemas are separate", () => {
  test("claim takes only claim:true plus a code", () => {
    expect(validateClaim({ claim: true, dayCode: "ABCDEFGHJKMNPQRS" })).toEqual({
      ok: true,
      value: { dayCode: "ABCDEFGHJKMNPQRS" },
    });
    expect(validateClaim({ claim: true, code: "ABCDEFGH" })).toEqual({
      ok: true,
      value: { code: "ABCDEFGH" },
    });
    expect(validateClaim({ claim: "yes", code: "ABCDEFGH" }).ok).toBe(false);
    expect(validateClaim({ claim: true }).ok).toBe(false);
    expect(validateClaim({ claim: true, code: "ABCDEFGH", name: "Sample" }).ok).toBe(false);
    expect(validateClaim({ claim: true, code: 12345678 }).ok).toBe(false);
    expect(validateClaim({ claim: true, code: "A".repeat(CREDENTIAL_MAX.code + 1) }).ok).toBe(
      false,
    );
    expect(validateClaim({ claim: true, dayCode: "A".repeat(CREDENTIAL_MAX.dayCode + 1) }).ok).toBe(
      false,
    );
  });

  test("submit refuses a claim field and overlong credentials", () => {
    expect(validateSelfCheckin({ ...ok, ticket: "t", claim: true }).ok).toBe(false);
    expect(validateSelfCheckin({ ...ok, claim: false }).ok).toBe(false);
    expect(validateSelfCheckin({ ...ok, ticket: "t".repeat(CREDENTIAL_MAX.ticket + 1) }).ok).toBe(
      false,
    );
    expect(validateSelfCheckin({ ...ok, code: "c".repeat(CREDENTIAL_MAX.code + 1) }).ok).toBe(
      false,
    );
    expect(validateSelfCheckin({ ...ok, ticket: "t".repeat(CREDENTIAL_MAX.ticket) }).ok).toBe(true);
  });
});
