import { describe, expect, it } from 'vitest';
import { pastRunsPage } from '../src/lib/past-runs';

describe('past run archive', () => {
  it('lists older dates newest first without the upcoming Saturday', () => {
    const page = pastRunsPage(new Date('2026-12-22T03:17:00Z'));
    expect(page.runs.map((run) => run.localDate)).toEqual(['2026-12-19', '2026-12-12', '2026-12-05', '2026-11-28', '2026-11-14', '2026-11-07']);
    expect(page.runs[0]?.runNumber).toBe(33);
  });
  it('does not archive Saturday until the run ends', () => {
    expect(pastRunsPage(new Date('2026-12-19T13:29:00Z')).runs[0]?.localDate).toBe('2026-12-12');
    expect(pastRunsPage(new Date('2026-12-19T13:30:00Z')).runs[0]?.localDate).toBe('2026-12-19');
  });
  it('continues without duplicate dates and stops at run one', () => {
    const now = new Date('2026-12-22T03:17:00Z');
    const first = pastRunsPage(now);
    const second = pastRunsPage(now, first.nextBefore!);
    expect(second.runs[0]?.runNumber).toBe(26);
    expect(second.runs.some((run) => first.runs.some((old) => old.id === run.id))).toBe(false);
    expect(pastRunsPage(now, 2).runs.map((run) => run.runNumber)).toEqual([1]);
    expect(pastRunsPage(now, 2).nextBefore).toBeNull();
  });
});