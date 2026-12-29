import type { SupabaseClient } from '@supabase/supabase-js'
import { paceLabel } from '@/lib/rsvp-pace'
import { isAdminEmail } from '@/lib/admin/allowlist'
import { ACTIVE_WAIVER_SEASON, seasonOfSignature } from '@/lib/waiver-season'
import type { RosterEntry, RosterWaiver } from './types'

function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow' },
  })
}

async function database(): Promise<SupabaseClient> {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  return supabaseAdmin as unknown as SupabaseClient
}

async function admin(request: Request, db: SupabaseClient) {
  const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1]
  if (!token) return null
  const { data, error } = await db.auth.getUser(token)
  return !error && data.user?.email_confirmed_at && isAdminEmail(data.user.email) ? data.user.email! : null
}

const normalizeEmail = (value: string) => value.trim().toLowerCase()
const normalizeName = (value: string) => value.trim().toLowerCase().replace(/\s+/g, ' ')
const digits = (value: string) => value.replace(/\D/g, '')

function contactKind(contact: string): RosterEntry['contactKind'] {
  if (contact.includes('@')) return 'email'
  if (digits(contact).length >= 7) return 'phone'
  return 'other'
}

/** Stable identity for grouping RSVPs: email, else last 10 phone digits, else the name. */
function identityKey(name: string, contact: string) {
  const kind = contactKind(contact)
  if (kind === 'email') return `e:${normalizeEmail(contact)}`
  if (kind === 'phone') return `p:${digits(contact).slice(-10)}`
  return `n:${normalizeName(name)}`
}

export async function adminRoster(request: Request) {
  if (!request.headers.get('authorization')?.match(/^Bearer .+$/))
    return json({ error: 'Sign in with an existing GRYT admin account.' }, 403)

  let db: SupabaseClient
  try {
    db = await database()
  } catch {
    return json({ error: 'The roster is temporarily unavailable. Please try again.' }, 503)
  }

  const actor = await admin(request, db)
  if (!actor) return json({ error: 'Sign in with an existing GRYT admin account.' }, 403)

  const [rsvpResult, [currentResult, pastResult]] = await Promise.all([
    db.from('rsvps').select('id,name,contact,event_label,pace,created_at').order('created_at', { ascending: false }).limit(2000),
    loadRosterWaivers(db),
  ])

  if (rsvpResult.error || currentResult.error || pastResult.error) {
    return json({ error: 'The roster could not be loaded right now. Please try again.' }, 503)
  }

  const roster = buildRoster((rsvpResult.data ?? []) as Row[], [...(currentResult.data ?? []), ...(pastResult.data ?? [])] as Row[])
  return json({
    season: ACTIVE_WAIVER_SEASON,
    roster,
    totals: {
      people: roster.length,
      rsvps: rsvpResult.data?.length ?? 0,
      withWaiver: roster.filter((entry) => entry.waiver).length,
    },
  })
}

type Row = Record<string, unknown>

/**
 * Active-season and earlier signatures as two season-filtered queries, so the
 * 2,000-row limit never lets older seasons push current signatures out.
 */
export function loadRosterWaivers(db: SupabaseClient) {
  const columns = 'full_name,email,signed_on,season,waiver_version'
  return Promise.all([
    db.from('waiver_signatures').select(columns).eq('season', ACTIVE_WAIVER_SEASON).order('signed_on', { ascending: false }).limit(2000),
    db.from('waiver_signatures').select(columns).lt('season', ACTIVE_WAIVER_SEASON).order('signed_on', { ascending: false }).limit(2000),
  ])
}

/** Same matching rules as before (email, else name), within one set of rows. */
function waiverLookup(rows: Row[]) {
  const byEmail = new Map<string, RosterWaiver>()
  const byName = new Map<string, RosterWaiver>()
  for (const row of rows) {
    const record = { signedOn: row.signed_on as string, season: seasonOfSignature(row), version: row.waiver_version as string }
    const email = normalizeEmail((row.email as string) ?? '')
    const name = normalizeName((row.full_name as string) ?? '')
    if (email && !byEmail.has(email)) byEmail.set(email, record)
    if (name && !byName.has(name)) byName.set(name, record)
  }
  return (kind: RosterEntry['contactKind'], name: string, contact: string): RosterWaiver | null =>
    (kind === 'email' ? byEmail.get(normalizeEmail(contact)) : undefined) ?? byName.get(normalizeName(name)) ?? null
}

/**
 * Group RSVPs (newest first) into runners. `waiver` is the active season only;
 * `pastWaiver` keeps the newest earlier-season signature visible, so a 2026
 * signer reads as "no 2027 waiver" with their 2026 date still shown.
 */
export function buildRoster(rsvps: Row[], waivers: Row[], season = ACTIVE_WAIVER_SEASON): RosterEntry[] {
  // The season is checked before matching, so identity rules never mix seasons.
  const current = waiverLookup(waivers.filter((row) => seasonOfSignature(row) === season))
  const past = waiverLookup(waivers.filter((row) => seasonOfSignature(row) < season))

  const entries = new Map<string, RosterEntry>()
  for (const row of rsvps) {
    const name = ((row.name as string) ?? '').trim()
    const contact = ((row.contact as string) ?? '').trim()
    const createdAt = row.created_at as string
    const key = identityKey(name, contact)
    const existing = entries.get(key)

    if (existing) {
      existing.rsvpCount += 1
      if (createdAt < existing.firstRsvp) existing.firstRsvp = createdAt
      if (createdAt > existing.lastRsvp) existing.lastRsvp = createdAt
      // Rows arrive newest first, so the first pace seen is the latest one.
      if (!existing.pace) existing.pace = paceLabel(row.pace)
      const label = (row.event_label as string) ?? ''
      if (label && !existing.eventLabels.includes(label)) existing.eventLabels.push(label)
      continue
    }

    const kind = contactKind(contact)
    entries.set(key, {
      key,
      name: name || '(no name given)',
      contact,
      contactKind: kind,
      firstRsvp: createdAt,
      lastRsvp: createdAt,
      rsvpCount: 1,
      pace: paceLabel(row.pace),
      eventLabels: (row.event_label as string) ? [row.event_label as string] : [],
      waiver: current(kind, name, contact),
      pastWaiver: past(kind, name, contact),
    })
  }

  return Array.from(entries.values()).sort((a, b) => b.lastRsvp.localeCompare(a.lastRsvp))
}
