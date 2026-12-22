export type RosterEntry = {
  key: string
  name: string
  contact: string
  contactKind: 'email' | 'phone' | 'other'
  firstRsvp: string
  lastRsvp: string
  rsvpCount: number
  /** Pace from this runner's most recent RSVP that included one. */
  pace: string | null
  eventLabels: string[]
  waiver: { signedOn: string; season: number; version: string } | null
}

export type RosterResponse = {
  roster: RosterEntry[]
  totals: { people: number; rsvps: number; withWaiver: number }
}
