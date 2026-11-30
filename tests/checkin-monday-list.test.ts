import { describe, expect, test } from "bun:test";
import {
  checkinScore,
  mondayBringers,
  mondayFirstTimers,
  mondayListText,
} from "../src/lib/checkin/monday-list";

const person = (over: Record<string, unknown>) => ({
  name: "Sample Runner",
  contact: "",
  checkedIn: true,
  firstTimer: false,
  firstTimeAnswer: null as boolean | null,
  broughtBy: null as string | null,
  ...over,
});

const people = [
  person({
    name: "Sample Newcomer",
    contact: "new@example.com",
    firstTimeAnswer: true,
    broughtBy: "Test Regular",
  }),
  person({
    name: "Sample Second",
    contact: "412-555-0101",
    firstTimeAnswer: true,
    broughtBy: "test regular",
  }),
  person({ name: "Sample Regular", firstTimeAnswer: false }),
  person({ name: "Sample Rsvp", contact: "rsvp@example.com", firstTimer: true }),
  person({ name: "Sample Absent", firstTimeAnswer: true, checkedIn: false }),
  person({ name: "Sample Changed", firstTimer: true, firstTimeAnswer: false }),
];

describe("completeness score", () => {
  test("names divided by headcount", () => {
    expect(checkinScore(45, 50)).toBe(90);
    expect(checkinScore(28, 28)).toBe(100);
    expect(checkinScore(10, null)).toBeNull();
    expect(checkinScore(10, 0)).toBeNull();
  });
});

describe("Monday list", () => {
  test("first-timers are present only; an explicit No beats the RSVP", () => {
    expect(mondayFirstTimers(people).map((p) => p.name)).toEqual([
      "Sample Newcomer",
      "Sample Rsvp",
      "Sample Second",
    ]);
  });

  test("bringers are grouped case-insensitively", () => {
    expect(mondayBringers(people)).toEqual([
      { name: "Test Regular", brought: ["Sample Newcomer", "Sample Second"] },
    ]);
  });

  test("plain text is clean and complete", () => {
    const text = mondayListText({
      runNumber: 31,
      dateLabel: "Saturday, Dec 5",
      people,
      headcount: 50,
    });
    expect(text).toBe(
      [
        "GRYT Run #31, Saturday, Dec 5",
        "Monday list",
        "",
        "First-timers (3). Follow up within 24 hours:",
        "1. Sample Newcomer | new@example.com | brought by Test Regular",
        "2. Sample Rsvp | rsvp@example.com | first time per RSVP",
        "3. Sample Second | 412-555-0101 | brought by test regular",
        "",
        "Brought someone (1). Say thanks:",
        "- Test Regular brought Sample Newcomer, Sample Second",
        "",
        "Named: 5 of 50 counted (10%, target 90%).",
      ].join("\n"),
    );
    expect(text).not.toContain("\u2014");
  });

  test("empty run still produces readable text", () => {
    const text = mondayListText({
      runNumber: 31,
      dateLabel: "Saturday, Dec 5",
      people: [],
      headcount: null,
    });
    expect(text).toContain("None recorded.");
    expect(text).toContain("Headcount not entered.");
  });
});
