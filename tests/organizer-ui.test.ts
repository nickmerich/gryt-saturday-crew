import { describe, expect, test } from "bun:test";
import {
  checkinEmptyMessage,
  errorRowKey,
  keepArmedUndo,
  memberFlagsView,
  namesToTarget,
  partyGuestLabel,
  writeSection,
} from "../src/lib/admin/organizer-ui";
import { SCORE_TARGET } from "../src/lib/checkin/monday-list";

describe("party guest label", () => {
  test("party size counts the runner", () => {
    expect(partyGuestLabel(1)).toBe("");
    expect(partyGuestLabel(2)).toBe("bringing 1");
    expect(partyGuestLabel(4)).toBe("bringing 3");
  });
  test("5 is the 5+ button", () => {
    expect(partyGuestLabel(5)).toBe("bringing 4+");
    expect(partyGuestLabel(9)).toBe("bringing 4+");
  });
  test("bad values show nothing", () => {
    expect(partyGuestLabel(0)).toBe("");
    expect(partyGuestLabel(Number.NaN)).toBe("");
  });
});

describe("names to target", () => {
  test("uses the shared target, not a copy of it", () => {
    expect(namesToTarget(50, 40, SCORE_TARGET)).toBe(5);
    expect(namesToTarget(50, 45, SCORE_TARGET)).toBe(0);
  });
  test("follows the target if it changes", () => {
    expect(namesToTarget(70, 0, 90)).toBe(63);
    expect(namesToTarget(50, 0, 80)).toBe(40);
  });
  test("no headcount means nothing to chase", () => {
    expect(namesToTarget(null, 3, 90)).toBe(0);
    expect(namesToTarget(0, 3, 90)).toBe(0);
    expect(namesToTarget(10, 12, 90)).toBe(0);
  });
});

describe("check-in empty message", () => {
  const base = { total: 4, query: "", onlyMissing: false, editable: true };
  test("no RSVPs is not 'no match'", () => {
    expect(checkinEmptyMessage({ ...base, total: 0 })).toContain("No RSVPs or check-ins yet");
    expect(checkinEmptyMessage({ ...base, total: 0, editable: false })).toBe(
      "No RSVPs or check-ins for this run.",
    );
  });
  test("search and filter", () => {
    expect(checkinEmptyMessage({ ...base, query: "zed" })).toBe("Nobody matches that search.");
    expect(checkinEmptyMessage({ ...base, onlyMissing: true })).toBe(
      "Everyone on the list is checked in.",
    );
  });
});

describe("error row", () => {
  test("ties check-in and undo errors to a visible row", () => {
    expect(errorRowKey({ action: "check-in", personKey: "a" }, ["a", "b"])).toBe("a");
    expect(errorRowKey({ action: "undo", personKey: "b" }, ["a", "b"])).toBe("b");
  });
  test("falls back to the page error otherwise", () => {
    expect(errorRowKey({ action: "undo", personKey: "c" }, ["a"])).toBeNull();
    expect(errorRowKey({ action: "paper", name: "x" }, ["a"])).toBeNull();
    expect(errorRowKey({ action: "headcount", headcount: 4 }, ["a"])).toBeNull();
    expect(errorRowKey(undefined, ["a"])).toBeNull();
  });
});

describe("member flags", () => {
  test("OK waits for the sync query", () => {
    expect(memberFlagsView([], { status: "pending" })).toEqual({
      issues: [],
      note: "Checking…",
      ok: false,
    });
    expect(memberFlagsView([], { status: "success" }).ok).toBe(true);
  });
  test("sync flags and errors", () => {
    expect(memberFlagsView(["No Strava"], { status: "success", duplicate: true }).issues).toEqual([
      "No Strava",
      "Duplicate",
    ]);
    const failed = memberFlagsView([], { status: "error" });
    expect(failed.note).toBe("Couldn't check");
    expect(failed.ok).toBe(false);
  });
});

describe("write section", () => {
  test("maps each check-in action to where its message shows", () => {
    expect(writeSection({ action: "paper", name: "x" })).toBe("paper");
    expect(writeSection({ action: "headcount", headcount: 3 })).toBe("headcount");
    expect(writeSection({ action: "check-in", personKey: "a" })).toBe("row");
    expect(writeSection({ action: "undo", personKey: "a" })).toBe("row");
    expect(writeSection(undefined)).toBeNull();
  });
});

describe("keepArmedUndo", () => {
  const people = [
    { key: "a", checkedIn: true },
    { key: "b", checkedIn: false },
  ];
  test("keeps an undo armed for a checked-in person", () => {
    expect(keepArmedUndo("a", people)).toBe("a");
  });
  test("disarms when the person is no longer checked in or gone", () => {
    expect(keepArmedUndo("b", people)).toBeNull();
    expect(keepArmedUndo("z", people)).toBeNull();
  });
  test("nothing armed stays nothing", () => {
    expect(keepArmedUndo(null, people)).toBeNull();
  });
});
