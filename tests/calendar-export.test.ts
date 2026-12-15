import { expect, test, setSystemTime } from "bun:test";
import { nextSaturdayIcsDataUrl, upcomingOccurrences, occurrenceTime, getOccurrence } from "../src/lib/run-schedule";

test("the same Saturday calendar export stays identical across render clocks", () => {
  const localMonday = new Date(2026, 9, 19, 4, 18);
  try {
    setSystemTime(new Date("2026-10-19T08:18:00Z"));
    const serverUrl = nextSaturdayIcsDataUrl(localMonday);
    setSystemTime(new Date("2026-10-19T08:18:03Z"));
    expect(nextSaturdayIcsDataUrl(localMonday)).toBe(serverUrl);
    const calendar = decodeURIComponent(serverUrl.split(",").slice(1).join(","));
    expect(calendar).toContain("DTSTART;TZID=America/New_York:20261024T070000");
    expect(calendar).toContain("UID:gryt-run-20261024@grytrunclub.com");
    expect(calendar).toContain("DTSTAMP:20260905T000000Z");
  } finally {
    setSystemTime();
  }
});
test("upcoming calendar dates roll into January with Eastern start times", () => {
  const runs = upcomingOccurrences(3, new Date("2026-12-15T19:06:00Z"));
  expect(runs.map((run) => run.localDate)).toEqual(["2026-12-19", "2026-12-26", "2027-01-02"]);
  expect(runs.map((run) => occurrenceTime(run))).toEqual(["7:00 AM", "7:00 AM", "7:00 AM"]);
});

test("calendar retains cancelled dates but RSVP uses the next eligible run", () => {
  const now = new Date("2026-11-17T19:00:00Z");
  const runs = upcomingOccurrences(3, now);
  expect(runs[0]?.localDate).toBe("2026-11-21");
  expect(runs[0]?.status).toBe("cancelled");
  expect(getOccurrence(now).localDate).toBe("2026-11-28");
});

test("calendar advances once Saturday's run has finished", () => {
  expect(upcomingOccurrences(1, new Date("2026-12-19T13:31:00Z"))[0]?.localDate).toBe("2026-12-26");
});
