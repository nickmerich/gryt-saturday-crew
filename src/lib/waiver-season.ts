/**
 * The one place that says which waiver season new signatures belong to.
 *
 * Rolling to a new season is a deliberate, reviewed change (the legal text is
 * approved per season), so this is a constant, not a clock. Do not derive it
 * from `new Date()` or from anything the browser sends.
 *
 * Rules the rest of the app relies on:
 * - New signatures are written with ACTIVE_WAIVER_SEASON and its version.
 * - A signature only counts for the season stored on its own row. A 2026
 *   signature never counts as a 2027 one.
 * - Receipts, PDFs and emails describe the season of the record they are
 *   about, not the active season.
 *
 * The database enforces the same pairing (see the waiver season migration in
 * supabase/migrations). Change both together. See docs/waiver-season-rollover.md.
 */
export const ACTIVE_WAIVER_SEASON = 2027;

/** The season every signature carried before seasons were tracked in code. */
export const FIRST_WAIVER_SEASON = 2026;

export type WaiverSeasonInfo = {
  season: number;
  /** Stored in waiver_signatures.waiver_version. */
  version: string;
  /** "December 31, 2027" */
  coverageEndLong: string;
  /** "Dec 31, 2027" */
  coverageEndShort: string;
  /** Browser storage key for this season's signed receipt. */
  storageKey: string;
  /** Filename prefix for this season's PDF receipt. */
  pdfPrefix: string;
};

export function isWaiverSeason(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= FIRST_WAIVER_SEASON &&
    value <= ACTIVE_WAIVER_SEASON
  );
}

export function waiverSeasonInfo(season: number): WaiverSeasonInfo {
  return {
    season,
    version: `gryt-run-club-${season}-v1`,
    coverageEndLong: `December 31, ${season}`,
    coverageEndShort: `Dec 31, ${season}`,
    storageKey: `gryt_waiver_${season}`,
    pdfPrefix: `gryt-waiver-${season}-`,
  };
}

export const ACTIVE_WAIVER: WaiverSeasonInfo = waiverSeasonInfo(ACTIVE_WAIVER_SEASON);

/**
 * Season of a stored signature. Rows written before this module existed are
 * all FIRST_WAIVER_SEASON, so a missing or unreadable value falls back to
 * that, never to the active season.
 */
export function seasonOfSignature(row: {
  season?: number | null;
  waiver_version?: string | null;
}): number {
  if (isWaiverSeason(row.season)) return row.season;
  const fromVersion = /^gryt-run-club-(\d{4})-v\d+$/.exec(row.waiver_version ?? "");
  if (fromVersion) {
    const parsed = Number(fromVersion[1]);
    if (isWaiverSeason(parsed)) return parsed;
  }
  return FIRST_WAIVER_SEASON;
}

/**
 * Season a run belongs to, from its calendar date ("YYYY-MM-DD" or an ISO
 * timestamp that starts with one). Runs are dated in Eastern time by the
 * events table, so the year of the stored date is the season.
 */
export function seasonForRunDate(runDate: string | null | undefined): number {
  const match = /^(\d{4})-\d{2}-\d{2}/.exec(runDate ?? "");
  if (!match) return ACTIVE_WAIVER_SEASON;
  return Number(match[1]);
}

/** True when a signature row counts for the given season. */
export function signatureCountsForSeason(
  row: { season?: number | null; waiver_version?: string | null },
  season: number,
): boolean {
  return seasonOfSignature(row) === season;
}

/** A signed receipt the browser keeps after a signature. */
export type StoredWaiverReceipt = {
  id: string;
  signed_on: string;
  name: string;
  guardian?: string;
  season: number;
};

/**
 * Parses a receipt saved in browser storage. Receipts saved before seasons
 * were tracked have no season and are FIRST_WAIVER_SEASON receipts.
 */
export function parseStoredWaiverReceipt(raw: string | null | undefined): StoredWaiverReceipt | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw);
    if (!v?.id || !v?.signed_on || !v?.name) return null;
    return {
      id: String(v.id),
      signed_on: String(v.signed_on),
      name: String(v.name),
      ...(typeof v.guardian === "string" && v.guardian ? { guardian: v.guardian } : {}),
      season: seasonOfSignature({ season: v.season }),
    };
  } catch {
    return null;
  }
}

/**
 * The active season's receipt, or null. Reads only the active season's key
 * and never touches older keys, so a 2026 receipt cannot mark 2027 signed.
 */
export function activeStoredWaiverReceipt(
  storage: Pick<Storage, "getItem">,
): StoredWaiverReceipt | null {
  try {
    const receipt = parseStoredWaiverReceipt(storage.getItem(ACTIVE_WAIVER.storageKey));
    return receipt && receipt.season === ACTIVE_WAIVER_SEASON ? receipt : null;
  } catch {
    return null;
  }
}
