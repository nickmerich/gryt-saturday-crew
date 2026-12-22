import { occurrenceFor, RUN_ANCHOR_MS, RUN_ANCHOR_NUMBER, type RunOccurrence } from './run-schedule';

const WEEK = 7 * 24 * 60 * 60 * 1000;
export const PAST_RUNS_PAGE_SIZE = 6;

/** Schedule history, not evidence of attendance. Never expose an unfinished or cancelled run. */
export function pastRunsPage(now: Date, before?: number): { runs: RunOccurrence[]; nextBefore: number | null } {
  const latest = RUN_ANCHOR_NUMBER + Math.floor((now.getTime() - RUN_ANCHOR_MS) / WEEK);
  let number = Math.min(latest, before === undefined ? latest : before - 1);
  const runs: RunOccurrence[] = [];
  while (number >= 1) {
    const date = new Date(RUN_ANCHOR_MS + (number - RUN_ANCHOR_NUMBER) * WEEK).toISOString().slice(0, 10);
    const run = occurrenceFor(date, now);
    number -= 1;
    if (run.status !== 'completed') continue;
    if (runs.length === PAST_RUNS_PAGE_SIZE) return { runs, nextBefore: runs[runs.length - 1]!.runNumber };
    runs.push(run);
  }
  return { runs, nextBefore: null };
}