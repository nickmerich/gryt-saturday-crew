import { expect, test, setSystemTime } from "bun:test";
import { icsForMonth } from "../src/routes/calendar";
import { nextSaturdayIcsDataUrl, upcomingOccurrences, occurrenceTime, getOccurrence } from "../src/lib/run-schedule";

test("month export uses the loader clock and preserves every December event field", () => {
  const loaderNow = "2026-12-01T14:00:01.987Z";
  try {
    setSystemTime(new Date(loaderNow));
    const server = icsForMonth(2026, 11, loaderNow);
    setSystemTime(new Date("2026-12-01T14:00:04.000Z"));
    expect(icsForMonth(2026, 11, loaderNow)).toBe(server);
    const decode = (href: string) => decodeURIComponent(href.slice(href.indexOf(",") + 1));
    const calendar = decode(server);
    const later = decode(icsForMonth(2026, 11, "2026-12-01T14:00:04.000Z"));
    expect(later).toBe(calendar.replaceAll("DTSTAMP:20261201T140001Z", "DTSTAMP:20261201T140004Z"));
    const events = calendar.match(/BEGIN:VEVENT[\s\S]*?END:VEVENT/g);
    expect(events).toEqual(["05", "12", "19", "26"].map((day) => [
      "BEGIN:VEVENT",
      `UID:gryt-202612${day}-070000@grytrunclub.com`,
      "DTSTAMP:20261201T140001Z",
      `DTSTART;TZID=America/New_York:202612${day}T070000`,
      `DTEND;TZID=America/New_York:202612${day}T083000`,
      "SUMMARY:GRYT Saturday Long Run",
      "LOCATION:212 Valley Brook Rd\\, McMurray\\, PA 15317",
      "DESCRIPTION:All paces. Nobody gets dropped. https://grytrunclub.com",
      "URL:https://grytrunclub.com",
      "END:VEVENT",
    ].join("\r\n")));
  } finally {
    setSystemTime();
  }
});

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
