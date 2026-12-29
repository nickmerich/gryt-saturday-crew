import { describe, expect, it } from "bun:test";
import { calendarSaturdayState } from "../src/lib/calendar-cell";

describe("calendarSaturdayState", () => {
  it("labels a past Saturday as Done", () => {
    // 2026-12-26 run ended at 08:30 EST (13:30 UTC). Checking on 2026-12-28.
    const now = new Date("2026-12-28T15:00:00Z");
    const state = calendarSaturdayState("2026-12-26", now);
    expect(state).toEqual({ kind: "done", time: "7:00 AM", label: "Done" });
  });

  it("labels a future Saturday as upcoming Long run", () => {
    const now = new Date("2026-12-28T15:00:00Z");
    const state = calendarSaturdayState("2027-01-02", now);
    expect(state).toEqual({ kind: "upcoming", time: "7:00 AM", label: "Long run" });
  });

  it("labels a cancelled Saturday as No run", () => {
    // 2026-11-21 is in SKIPPED_RUN_DATES.
    const before = new Date("2026-11-10T15:00:00Z");
    expect(calendarSaturdayState("2026-11-21", before)).toEqual({
      kind: "cancelled",
      label: "No run",
    });
    // Still "No run" after the date has passed (not "Done").
    const after = new Date("2026-11-25T15:00:00Z");
    expect(calendarSaturdayState("2026-11-21", after)).toEqual({
      kind: "cancelled",
      label: "No run",
    });
  });

  it("keeps an in-progress Saturday active until endUtc", () => {
    // 2027-01-02 07:30 EST = 12:30 UTC (between 07:00 and 08:30 EST)
    const during = new Date("2027-01-02T12:30:00Z");
    expect(calendarSaturdayState("2027-01-02", during)).toEqual({
      kind: "upcoming",
      time: "7:00 AM",
      label: "Long run",
    });
  });
});
