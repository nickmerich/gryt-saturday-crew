import { describe, expect, it } from 'vitest'
import { isRsvpEmail, isRsvpPace, paceLabel, RSVP_PACES } from '../src/lib/rsvp-pace'

describe('Saturday RSVP pace and email', () => {
  it('offers exactly the four pace choices the database accepts', () => {
    expect(RSVP_PACES.map((p) => p.value)).toEqual(['walk', 'run_walk', 'easy_run', 'faster_run'])
    expect(isRsvpPace('run_walk')).toBe(true)
    expect(isRsvpPace('sprint')).toBe(false)
    expect(isRsvpPace(null)).toBe(false)
  })

  it('labels a saved pace and leaves older signups without one blank', () => {
    expect(paceLabel('easy_run')).toBe('Easy run')
    expect(paceLabel(null)).toBeNull()
    expect(paceLabel('unknown')).toBeNull()
  })

  it('requires a real email so the confirmation can be sent', () => {
    expect(isRsvpEmail(' runner@example.com ')).toBe(true)
    expect(isRsvpEmail('412-555-0100')).toBe(false)
    expect(isRsvpEmail('runner@example')).toBe(false)
  })
})
