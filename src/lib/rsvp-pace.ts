// Pace choices for the Saturday RSVP. Stored on rsvps.pace; the database
// accepts exactly these values (or nothing for older signups).
export const RSVP_PACES = [
  { value: 'walk', label: 'Walk' },
  { value: 'run_walk', label: 'Run / walk' },
  { value: 'easy_run', label: 'Easy run' },
  { value: 'faster_run', label: 'Faster run' },
] as const

export type RsvpPace = (typeof RSVP_PACES)[number]['value']

export const RSVP_PACE_VALUES = RSVP_PACES.map((p) => p.value) as [RsvpPace, ...RsvpPace[]]

export function isRsvpPace(value: unknown): value is RsvpPace {
  return typeof value === 'string' && (RSVP_PACE_VALUES as string[]).includes(value)
}

/** Display label for a stored pace; null when none (or an unknown value) is on file. */
export function paceLabel(value: unknown): string | null {
  return RSVP_PACES.find((p) => p.value === value)?.label ?? null
}

const RSVP_EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/

/** The RSVP form only takes an email, so the confirmation can always be sent. */
export function isRsvpEmail(value: string): boolean {
  return RSVP_EMAIL_RE.test(value.trim())
}
