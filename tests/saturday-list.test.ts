import { describe, expect, it } from 'vitest'
import { buildSaturdayList, cleanRunDayNote, paceCounts, runDaySendBlock } from '../src/lib/saturday-list'

const row = (over: Partial<Parameters<typeof buildSaturdayList>[0][number]>) => ({
  name: 'Sam',
  contact: 'sam@example.com',
  pace: 'easy_run',
  party_size: 1,
  first_timer: false,
  created_at: '2026-12-15T12:00:00Z',
  ...over,
})

describe('Saturday list', () => {
  it('lists each runner once per email with their latest pace', () => {
    const { entries, noEmailCount } = buildSaturdayList([
      row({ pace: 'walk', created_at: '2026-12-14T12:00:00Z' }),
      row({ contact: ' SAM@example.com ', pace: 'faster_run', party_size: 3, created_at: '2026-12-16T12:00:00Z' }),
      row({ name: 'Pat', contact: '412-555-0100' }),
    ])
    expect(entries).toHaveLength(1)
    expect(entries[0]).toMatchObject({ email: 'sam@example.com', pace: 'Faster run', partySize: 3 })
    expect(noEmailCount).toBe(1)
  })

  it('marks runners who already got this run-day email and counts paces', () => {
    const { entries } = buildSaturdayList(
      [row({}), row({ name: 'Jo', contact: 'jo@example.com', pace: null })],
      new Set(['sam@example.com']),
    )
    expect(entries.find((e) => e.email === 'sam@example.com')?.runDayEmailSent).toBe(true)
    expect(entries.find((e) => e.email === 'jo@example.com')?.runDayEmailSent).toBe(false)
    expect(paceCounts(entries)).toEqual([
      { label: 'Easy run', count: 1 },
      { label: 'Not given', count: 1 },
    ])
  })

  it('only allows the run-day email from 24 hours before a run that is on until it ends', () => {
    const run = { status: 'scheduled', startUtc: '2026-12-19T12:00:00Z', endUtc: '2026-12-19T13:30:00Z' }
    expect(runDaySendBlock(run, new Date('2026-12-17T12:00:00Z'))).toMatch(/24 hours/)
    expect(runDaySendBlock(run, new Date('2026-12-18T13:00:00Z'))).toBeNull()
    expect(runDaySendBlock({ ...run, status: 'in-progress' }, new Date('2026-12-19T12:30:00Z'))).toBeNull()
    expect(runDaySendBlock(run, new Date('2026-12-19T14:00:00Z'))).toMatch(/finished/)
    expect(runDaySendBlock({ ...run, status: 'cancelled' }, new Date('2026-12-19T11:00:00Z'))).toMatch(/not on/)
  })

  it('keeps the organizer note short and on one line', () => {
    expect(cleanRunDayNote('  Lot is icy.\n Park on the street. ')).toBe('Lot is icy. Park on the street.')
    expect(cleanRunDayNote('x'.repeat(400))).toHaveLength(280)
    expect(cleanRunDayNote(undefined)).toBe('')
  })
})
