import { expect, test } from "bun:test";
import { ACTIVE_WAIVER } from "../src/lib/waiver-season";

function sign(version: string, reject = false) {
  const child = Bun.spawnSync([process.execPath, "tests/fixtures/waiver-write.ts", version, reject ? "reject" : "ok"]);
  if (child.exitCode !== 0) throw new Error(child.stderr.toString());
  return JSON.parse(child.stdout.toString());
}

for (const version of ["", "gryt-run-club-2026-v1", "gryt-run-club-2027-v2"]) {
  test(`reject a stale release before writing: ${version || "missing"}`, () => {
    const response = sign(version);
    expect(response.error).toBe("This page is out of date. Refresh and sign again.");
    expect(response.writes).toHaveLength(0);
    expect(response.session).toBeUndefined();
    expect(response.email).toBeUndefined();
    expect(JSON.parse(response.logs[0]).event).toBe("stale_release");
  });
}

test("the approved text writes a separate active-season row and identifies it in all receipts", () => {
  const response = sign(ACTIVE_WAIVER.version);
  expect(response.error).toBeUndefined();
  expect(response.writes).toHaveLength(1);
  expect(response.writes[0].table).toBe("waiver_signatures");
  expect(response.writes[0].row).toMatchObject({ season: 2027, waiver_version: ACTIVE_WAIVER.version });
  expect(response.result).toEqual({ id: "synthetic", signed_on: "2026-12-30", season: 2027 });
  expect(response.session.waiver_id).toBe(response.result.id);
  expect(response.email.templateData).toMatchObject({
    confirmationId: response.result.id,
    signedOn: response.result.signed_on,
    season: 2027,
    version: ACTIVE_WAIVER.version,
    coverageEndShort: "Dec 31, 2027",
    coverageEndLong: "December 31, 2027",
  });
  expect(JSON.parse(response.logs.at(-1))).toMatchObject({ event: "signed", season: 2027 });
});

test("an unexpanded database gives the original friendly error and no false success", () => {
  const response = sign(ACTIVE_WAIVER.version, true);
  expect(response.error).toBe("We couldn't save your signature. Please try again.");
  expect(response.result).toBeUndefined();
  expect(response.session).toBeUndefined();
  expect(response.email).toBeUndefined();
});
