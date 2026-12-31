import {
  occurrenceFor,
  occurrenceTime,
  type RunOccurrence,
} from "./run-schedule";

export type CalendarCellRunState =
  | { kind: "upcoming"; time: string; label: string }
  | { kind: "done"; time: string; label: "Done" }
  | { kind: "cancelled"; label: "No run" };

/**
 * Derive the monthly calendar cell state for a Saturday using the canonical
 * run-occurrence helper. Past runs render as "Done", cancelled/draft dates
 * render as "No run", and scheduled/modified/in-progress runs stay active.
 */
export function calendarSaturdayState(
  localDate: string,
  now: Date = new Date(),
  occ: RunOccurrence = occurrenceFor(localDate, now),
): CalendarCellRunState {
  if (occ.status === "cancelled" || occ.status === "draft") {
    return { kind: "cancelled", label: "No run" };
  }
  const time = occurrenceTime(occ);
  if (occ.status === "completed") {
    return { kind: "done", time, label: "Done" };
  }
  return { kind: "upcoming", time, label: "Long run" };
}
