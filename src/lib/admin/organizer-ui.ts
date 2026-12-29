// Pure display helpers for the organizer tools. No data access, no side effects.

/**
 * Guests a runner is bringing. `partySize` counts the runner (RSVP "How many coming?" 1 to 5,
 * where 5 means "5+"), so guests are partySize - 1. Matches the RSVP email and Saturday list.
 */
export function partyGuestLabel(partySize: number): string {
  if (!Number.isFinite(partySize) || partySize <= 1) return "";
  const size = Math.floor(partySize);
  if (size >= 5) return "bringing 4+";
  return `bringing ${size - 1}`;
}

/** Names still needed to reach the target percent of the counted headcount. Integer math. */
export function namesToTarget(headcount: number | null, named: number, targetPercent: number): number {
  if (headcount === null || !Number.isFinite(headcount) || headcount <= 0) return 0;
  return Math.max(0, Math.ceil((headcount * targetPercent) / 100) - named);
}

/** Empty-list message for the check-in list, so "no RSVPs" never reads as "no match". */
export function checkinEmptyMessage(input: {
  total: number;
  query: string;
  onlyMissing: boolean;
  editable: boolean;
}): string {
  if (input.total === 0)
    return input.editable
      ? "No RSVPs or check-ins yet for this run. Add walk-ins from the paper entry below."
      : "No RSVPs or check-ins for this run.";
  if (input.query.trim()) return "Nobody matches that search.";
  if (input.onlyMissing) return "Everyone on the list is checked in.";
  return "Nobody matches.";
}

/**
 * Which row a failed check-in or undo belongs to. Returns the person key when the failed call
 * named a person who is still visible, otherwise null (the page-level error shows instead).
 */
export function errorRowKey(
  variables: Record<string, unknown> | undefined,
  visibleKeys: ReadonlyArray<string>,
): string | null {
  const key = variables && typeof variables.personKey === "string" ? variables.personKey : null;
  if (!key) return null;
  const action = variables?.action;
  if (action !== "check-in" && action !== "undo") return null;
  return visibleKeys.includes(key) ? key : null;
}

/** Which on-page section a check-in write came from, so its message can show next to it. */
export function writeSection(
  variables: Record<string, unknown> | undefined,
): "paper" | "headcount" | "row" | null {
  const action = variables?.action;
  if (action === "paper") return "paper";
  if (action === "headcount") return "headcount";
  if (action === "check-in" || action === "undo") return "row";
  return null;
}

export type MemberFlagsView = {
  issues: string[];
  note: "Checking…" | "Couldn't check" | null;
  ok: boolean;
};

/**
 * Flags cell for one member. Contact and Strava issues are known right away; duplicate and
 * review flags need the sync query, so "OK" waits until that query has answered.
 */
export function memberFlagsView(
  localIssues: string[],
  sync: { status: "pending" | "error" | "success"; duplicate?: boolean; review?: boolean },
): MemberFlagsView {
  const issues = [...localIssues];
  if (sync.status === "success") {
    if (sync.duplicate) issues.push("Duplicate");
    if (sync.review) issues.push("Review");
  }
  const note = sync.status === "pending" ? "Checking…" : sync.status === "error" ? "Couldn't check" : null;
  return { issues, note, ok: issues.length === 0 && note === null };
}

/** How long an armed "Yes, undo" stays up before it quietly disarms. */
export const UNDO_CONFIRM_MS = 8000;

/** The attendance record an undo is armed for, as it was shown when armed. UI state only. */
export type ArmedUndo = { key: string; name: string; checkedInAt: string | null };

type UndoRow = { key: string; name: string; checkedIn: boolean; checkedInAt: string | null };

/**
 * True only when this row is still the same attendance record that was armed: same key,
 * still checked in, same displayed name, same check-in time, and the run is still editable.
 */
export function armedUndoMatches(armed: ArmedUndo | null, row: UndoRow, editable: boolean): boolean {
  return (
    armed !== null &&
    editable &&
    row.key === armed.key &&
    row.checkedIn &&
    row.name === armed.name &&
    row.checkedInAt === armed.checkedInAt
  );
}

/**
 * Keeps an armed undo only while its record is still on the list unchanged. Anything else
 * disarms it, so "Yes, undo" never points at a row that changed under it.
 */
export function keepArmedUndo(
  armed: ArmedUndo | null,
  people: UndoRow[],
  editable: boolean,
): ArmedUndo | null {
  if (armed === null) return null;
  const person = people.find((p) => p.key === armed.key);
  return person && armedUndoMatches(armed, person, editable) ? armed : null;
}
