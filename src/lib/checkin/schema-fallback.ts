// The first-timer columns and the headcount table come from migration
// 0017_checkin_first_timer_headcount.sql, which Lovable applies separately.
// Until it is applied, check-in must still save name and contact. These
// helpers recognise exactly the "that column / table does not exist" errors
// from Postgres and PostgREST for the named objects, and nothing else, so a
// real outage or permission problem is never mistaken for a missing update.

export const EXTRA_CHECKIN_COLUMNS = ["first_timer", "brought_by"] as const;
export const HEADCOUNT_TABLE = "run_headcounts";

type DbError =
  | { code?: string | null; message?: string | null; details?: string | null; hint?: string | null }
  | null
  | undefined;

function text(error: DbError): string {
  return `${error?.message ?? ""} ${error?.details ?? ""} ${error?.hint ?? ""}`;
}

/**
 * True for PostgREST PGRST204 ("Could not find the 'x' column ... in the
 * schema cache") or Postgres 42703 (undefined_column) naming one of `columns`.
 */
export function isMissingColumnError(error: DbError, columns: readonly string[]): boolean {
  if (!error) return false;
  if (error.code !== "PGRST204" && error.code !== "42703") return false;
  const message = text(error);
  return columns.some((column) => new RegExp(`(^|[^a-z_])${column}([^a-z_]|$)`).test(message));
}

/**
 * True for PostgREST PGRST205 ("Could not find the table 'public.x' in the
 * schema cache") or Postgres 42P01 (undefined_table) naming `table`.
 */
export function isMissingTableError(error: DbError, table: string): boolean {
  if (!error) return false;
  if (error.code !== "PGRST205" && error.code !== "42P01") return false;
  return new RegExp(`(^|[^a-z_])${table}([^a-z_]|$)`).test(text(error));
}

export type WriteResult<T> = { data: T | null; error: DbError };

/**
 * Run a write with the extra first-timer columns. If, and only if, the
 * database says those columns do not exist, retry once without them.
 * `extrasSaved` tells the caller whether first_timer / brought_by persisted.
 */
export async function writeWithExtrasFallback<T>(
  write: (includeExtras: boolean) => PromiseLike<WriteResult<T>>,
): Promise<WriteResult<T> & { extrasSaved: boolean }> {
  const first = await write(true);
  if (!first.error) return { ...first, extrasSaved: true };
  if (!isMissingColumnError(first.error, EXTRA_CHECKIN_COLUMNS))
    return { ...first, extrasSaved: false };
  const second = await write(false);
  return { ...second, extrasSaved: false };
}

/** Remove the extra columns from a row before a fallback write. */
export function withoutExtras<T extends Record<string, unknown>>(
  row: T,
): Omit<T, "first_timer" | "brought_by"> {
  const copy: Record<string, unknown> = { ...row };
  for (const column of EXTRA_CHECKIN_COLUMNS) delete copy[column];
  return copy as Omit<T, "first_timer" | "brought_by">;
}
