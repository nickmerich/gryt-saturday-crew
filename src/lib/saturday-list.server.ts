import type { SupabaseClient } from '@supabase/supabase-js'
import { isAdminEmail } from '@/lib/admin/allowlist'
import { sendInternalTransactionalEmail } from '@/lib/email/send-internal.server'
import { getOccurrence, occurrenceDateLong, occurrenceTime, type RunOccurrence } from '@/lib/run-schedule'
import {
  buildSaturdayList,
  cleanRunDayNote,
  paceCounts,
  RUN_DAY_MAX_RECIPIENTS,
  runDaySendBlock,
  type RunDaySendResult,
  type SaturdayListEntry,
  type SaturdayListResponse,
  type SaturdayListRow,
} from '@/lib/saturday-list'

const TEMPLATE = 'saturday-run-day'

function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow' },
  })
}

const DENIED = { error: 'Sign in with an existing GRYT admin account.' }

/** Returns the database client and the confirmed admin email, or a ready error response. */
async function authorize(request: Request): Promise<{ db: SupabaseClient; actor: string } | Response> {
  const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1]
  if (!token) return json(DENIED, 403)
  let db: SupabaseClient
  try {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    db = supabaseAdmin as unknown as SupabaseClient
  } catch {
    return json({ error: 'The Saturday list is temporarily unavailable. Please try again.' }, 503)
  }
  const { data, error } = await db.auth.getUser(token)
  if (error || !data.user?.email_confirmed_at || !isAdminEmail(data.user.email)) return json(DENIED, 403)
  return { db, actor: data.user.email! }
}

async function loadList(db: SupabaseClient, occ: RunOccurrence) {
  // Sign-ups for this run: tagged with its id, or untagged ones from the 9 days before it.
  const windowStart = new Date(new Date(occ.startUtc).getTime() - 9 * 86400000).toISOString()
  const [rsvps, sentLog] = await Promise.all([
    db
      .from('rsvps')
      .select('name,contact,pace,party_size,first_timer,created_at')
      .or(`event_id.eq.${occ.id},and(event_id.is.null,created_at.gte.${windowStart})`)
      .lte('created_at', occ.endUtc)
      .order('created_at', { ascending: false })
      .limit(1000),
    db
      .from('email_send_log')
      .select('recipient_email')
      .eq('template_name', TEMPLATE)
      .eq('status', 'sent')
      .gte('created_at', new Date(new Date(occ.startUtc).getTime() - 2 * 86400000).toISOString())
      .limit(1000),
  ])
  if (rsvps.error || sentLog.error) return null
  const already = new Set((sentLog.data ?? []).map((r) => String(r.recipient_email).toLowerCase()))
  return buildSaturdayList((rsvps.data ?? []) as SaturdayListRow[], already)
}

function templateData(occ: RunOccurrence, entry: Pick<SaturdayListEntry, 'name' | 'pace'>, note: string) {
  return {
    name: entry.name,
    runNumber: occ.runNumber,
    dateLabel: occurrenceDateLong(occ),
    timeLabel: occurrenceTime(occ),
    meetingPoint: occ.location.name,
    address: occ.location.address,
    mapsUrl: occ.location.mapsUrl,
    ...(entry.pace ? { pace: entry.pace } : {}),
    ...(note ? { note } : {}),
  }
}

export async function adminSaturdayList(request: Request) {
  const auth = await authorize(request)
  if (auth instanceof Response) return auth
  const occ = getOccurrence(new Date())
  const list = await loadList(auth.db, occ)
  if (!list) return json({ error: 'The Saturday list could not be loaded right now. Please try again.' }, 503)
  const block = runDaySendBlock(occ, new Date())
  const body: SaturdayListResponse = {
    run: {
      id: occ.id,
      runNumber: occ.runNumber,
      dateLabel: occurrenceDateLong(occ),
      timeLabel: occurrenceTime(occ),
      status: occ.status,
    },
    canSend: block === null,
    sendBlockedReason: block,
    entries: list.entries,
    noEmailCount: list.noEmailCount,
    paceCounts: paceCounts(list.entries),
    totals: {
      runners: list.entries.length,
      heads: list.entries.reduce((sum, e) => sum + e.partySize, 0),
      sent: list.entries.filter((e) => e.runDayEmailSent).length,
    },
  }
  return json(body)
}

/**
 * POST { mode: 'test' | 'all', note?, eventId }.
 * 'test' sends one copy to the signed-in organizer only. 'all' sends one
 * run-day email to each runner signed up for this run who has not had it yet.
 * Recipients always come from the database, never from the request.
 */
export async function adminSendRunDay(request: Request) {
  const auth = await authorize(request)
  if (auth instanceof Response) return auth

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return json({ error: 'Invalid request.' }, 400)
  }
  const input = (raw ?? {}) as Record<string, unknown>
  const mode = input['mode']
  if (mode !== 'test' && mode !== 'all') return json({ error: 'Invalid request.' }, 400)
  const note = cleanRunDayNote(input['note'])
  const occ = getOccurrence(new Date())

  if (mode === 'test') {
    const result = await sendInternalTransactionalEmail({
      templateName: TEMPLATE,
      recipientEmail: auth.actor,
      templateData: templateData(occ, { name: 'Organizer', pace: 'Easy run' }, note),
    })
    if (!result.ok) return json({ error: 'The test email could not be sent. Try again in a minute.' }, 502)
    return json({ sent: 1, skipped: 0, failed: 0 } satisfies RunDaySendResult)
  }

  // The page shows one run; refuse if the upcoming run changed since it loaded.
  if (input['eventId'] !== occ.id) {
    return json({ error: 'The run changed. Refresh the page and try again.' }, 409)
  }
  const block = runDaySendBlock(occ, new Date())
  if (block) return json({ error: block }, 409)

  const list = await loadList(auth.db, occ)
  if (!list) return json({ error: 'The Saturday list could not be loaded right now. Please try again.' }, 503)
  const pending = list.entries.filter((e) => !e.runDayEmailSent)
  if (pending.length > RUN_DAY_MAX_RECIPIENTS) {
    return json({ error: `This list is over ${RUN_DAY_MAX_RECIPIENTS} runners, which is too many for one run-day send.` }, 409)
  }

  const result: RunDaySendResult = { sent: 0, skipped: list.entries.length - pending.length, failed: 0 }
  for (const entry of pending) {
    // One run-day email per runner per run, even if the button is pressed twice.
    const r = await sendInternalTransactionalEmail({
      templateName: TEMPLATE,
      recipientEmail: entry.email,
      templateData: templateData(occ, entry, note),
      idempotencyKey: `${TEMPLATE}-${occ.id}-${entry.signedUpAt}`,
    })
    if (r.ok) result.sent += 1
    else if (r.reason === 'suppressed') result.skipped += 1
    else result.failed += 1
  }
  console.info('run-day email sent', { eventId: occ.id, ...result })
  return json(result)
}
