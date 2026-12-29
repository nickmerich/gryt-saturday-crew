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
  /** Signature for the active waiver season, or null. */
  waiver: RosterWaiver | null
  /** Newest signature from an earlier season, kept visible as history. */
  pastWaiver: RosterWaiver | null
}

export type RosterWaiver = { signedOn: string; season: number; version: string }

export type RosterResponse = {
  /** The waiver season `waiver` and `withWaiver` refer to. */
  season: number
  roster: RosterEntry[]
  totals: { people: number; rsvps: number; withWaiver: number }
}
