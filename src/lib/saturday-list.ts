// Saturday list: the runners who RSVP'd for one Saturday run, one entry per
// email, with the pace they picked. Pure helpers shared by the private admin
// page and its server handler.
import { paceLabel, RSVP_PACES } from './rsvp-pace'

export type SaturdayListRow = {
  name: string | null
  contact: string | null
  pace: string | null
  party_size: number | null
  first_timer: boolean | null
  created_at: string
}

export type SaturdayListEntry = {
  email: string
  name: string
  pace: string | null
  partySize: number
  firstTimer: boolean
  signedUpAt: string
  runDayEmailSent: boolean
}

export type SaturdayListResponse = {
  run: { id: string; runNumber: number; dateLabel: string; timeLabel: string; status: string }
  canSend: boolean
  sendBlockedReason: string | null
  entries: SaturdayListEntry[]
  noEmailCount: number
  paceCounts: Array<{ label: string; count: number }>
  totals: { runners: number; heads: number; sent: number }
}

export type RunDaySendResult = { sent: number; skipped: number; failed: number }

export const RUN_DAY_NOTE_MAX = 280
/** Hard ceiling for one run-day send. */
export const RUN_DAY_MAX_RECIPIENTS = 300

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * One entry per email. The newest RSVP wins for name and pace; an older pace
 * fills in when the newest RSVP has none. Signups without an email are counted
 * but cannot be emailed.
 */
export function buildSaturdayList(
  rows: SaturdayListRow[],
  alreadySent: ReadonlySet<string> = new Set(),
): { entries: SaturdayListEntry[]; noEmailCount: number } {
  const byEmail = new Map<string, SaturdayListEntry>()
  let noEmailCount = 0
  const newestFirst = [...rows].sort((a, b) => b.created_at.localeCompare(a.created_at))
  for (const row of newestFirst) {
    const email = (row.contact ?? '').trim().toLowerCase()
    if (!EMAIL_RE.test(email)) {
      noEmailCount += 1
      continue
    }
    const existing = byEmail.get(email)
    if (existing) {
      if (!existing.pace) existing.pace = paceLabel(row.pace)
      existing.partySize = Math.max(existing.partySize, row.party_size ?? 1)
      existing.firstTimer = existing.firstTimer || row.first_timer === true
      continue
    }
    byEmail.set(email, {
      email,
      name: (row.name ?? '').trim() || '(no name given)',
      pace: paceLabel(row.pace),
      partySize: row.party_size ?? 1,
      firstTimer: row.first_timer === true,
      signedUpAt: row.created_at,
      runDayEmailSent: alreadySent.has(email),
    })
  }
  return { entries: Array.from(byEmail.values()), noEmailCount }
}

export function paceCounts(entries: SaturdayListEntry[]): Array<{ label: string; count: number }> {
  const counts = [...RSVP_PACES.map((p) => p.label), 'Not given'].map((label) => ({
    label,
    count: entries.filter((e) => (e.pace ?? 'Not given') === label).length,
  }))
  return counts.filter((c) => c.count > 0)
}

/**
 * The run-day email only goes out for a run that is still on, from the day
 * before it until it ends. Returns null when sending is allowed.
 */
export function runDaySendBlock(
  run: { status: string; startUtc: string; endUtc: string },
  now: Date,
): string | null {
  if (run.status !== 'scheduled' && run.status !== 'in-progress') return 'This run is not on, so no run-day email can go out.'
  const start = new Date(run.startUtc).getTime()
  const end = new Date(run.endUtc).getTime()
  if (now.getTime() > end) return 'This run has finished.'
  if (now.getTime() < start - 24 * 60 * 60 * 1000) {
    return 'The run-day email opens 24 hours before the run starts.'
  }
  return null
}

export function cleanRunDayNote(raw: unknown): string {
  return typeof raw === 'string' ? raw.replace(/\s+/g, ' ').trim().slice(0, RUN_DAY_NOTE_MAX) : ''
}
