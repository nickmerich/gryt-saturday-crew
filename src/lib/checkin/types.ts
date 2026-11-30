export type CheckinPerson = {
  /** stable identity key (email / phone / name) */
  key: string;
  name: string;
  contact: string;
  /** how this person got on the list */
  source: "rsvp" | "walk-in" | "self" | "paper";
  rsvpCount: number;
  partySize: number;
  /** True when the RSVP said first time, or the check-in answer said Yes. */
  firstTimer: boolean;
  /** The answer given at check-in: true, false, or null when not asked or not saved. */
  firstTimeAnswer: boolean | null;
  /** Who brought them, as typed at check-in. */
  broughtBy: string | null;
  waiverSignedOn: string | null;
  checkedIn: boolean;
  checkedInAt: string | null;
  checkedInBy: string | null;
  note: string | null;
  /** Consecutive finished Saturday runs attended, counting back from the last one. */
  streakCurrent: number;
  /** Best ever run of consecutive attendances. */
  streakLongest: number;
};

export type CheckinResponse = {
  event: {
    id: string;
    runNumber: number;
    localDate: string;
    label: string;
    status: string;
    startUtc: string;
    endUtc: string;
  };
  people: CheckinPerson[];
  totals: {
    expected: number;
    present: number;
    walkIns: number;
    missingWaiver: number;
    notYetIn: number;
    firstTimers: number;
  };
  /** Headcount the owner entered for this run, or null. */
  headcount: number | null;
  /**
   * 'ready' when the first-timer columns and headcount table exist,
   * 'needs-update' when migration 0017 has not been applied yet,
   * 'unavailable' when they could not be checked (outage, not a missing update).
   */
  tracking: "ready" | "needs-update" | "unavailable";
  /** Owner may add or change check-ins for this date. */
  editable: boolean;
  editableReason: string | null;
};

export type CheckinMutationResponse = {
  ok: true;
  /** False when first_timer / brought_by could not be stored (migration pending). */
  extrasSaved: boolean;
  /** Set when a different row with the same name is already on this run. */
  similarName?: boolean;
  updatedExisting?: boolean;
};

export type SelfCheckinSuccess = {
  ok: true;
  firstName: string;
  runNumber: number;
  firstTimer: boolean;
  /** False when attendance saved but the first-time / brought-by answers did not. */
  answersSaved: boolean;
};
