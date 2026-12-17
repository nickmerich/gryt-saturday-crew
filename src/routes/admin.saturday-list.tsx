import { createFileRoute, Link } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { isAdminEmail } from '@/lib/admin/allowlist'
import { RUN_DAY_NOTE_MAX, type RunDaySendResult, type SaturdayListResponse } from '@/lib/saturday-list'

export const Route = createFileRoute('/admin/saturday-list')({
  ssr: false,
  head: () => ({
    meta: [
      { title: 'Admin · Saturday list · gryt' },
      { name: 'robots', content: 'noindex,nofollow' },
    ],
  }),
  component: SaturdayListPage,
  errorComponent: ({ error }) => (
    <div className="min-h-screen bg-background text-foreground p-12">
      <h1 className="display-condensed text-3xl">Saturday list error</h1>
      <p className="mt-2 text-sm text-muted-foreground">{error instanceof Error ? error.message : String(error)}</p>
    </div>
  ),
  notFoundComponent: () => <div className="p-12 text-foreground">Not found.</div>,
})

async function call<T>(init?: { body: unknown }): Promise<T> {
  const { data } = await supabase.auth.getSession()
  if (!data.session) throw new Error('Sign in to continue.')
  const response = await fetch('/api/admin/saturday-list', {
    method: init ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${data.session.access_token}`,
      ...(init ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(init ? { body: JSON.stringify(init.body) } : {}),
  })
  const body = await response.json()
  if (!response.ok) throw new Error(body.error || 'Request failed.')
  return body as T
}

function SaturdayListPage() {
  const [access, setAccess] = useState<'loading' | 'out' | 'denied' | 'admin'>('loading')
  const [note, setNote] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const queryClient = useQueryClient()

  useEffect(() => {
    let alive = true
    const update = (email?: string | null) => {
      if (alive) setAccess(!email ? 'out' : isAdminEmail(email) ? 'admin' : 'denied')
    }
    supabase.auth
      .getUser()
      .then(({ data }) => update(data.user?.email))
      .catch(() => update())
    const { data } = supabase.auth.onAuthStateChange((_event, session) => update(session?.user.email))
    return () => {
      alive = false
      data.subscription.unsubscribe()
    }
  }, [])

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'saturday-list'],
    queryFn: () => call<SaturdayListResponse>(),
    enabled: access === 'admin',
    retry: false,
  })

  const send = useMutation({
    mutationFn: (mode: 'test' | 'all') =>
      call<RunDaySendResult>({ body: { mode, note, eventId: data?.run.id } }).then((result) => ({ mode, result })),
    onSuccess: ({ mode, result }) => {
      setConfirming(false)
      setMessage(
        mode === 'test'
          ? 'Test sent to your own inbox.'
          : `Sent to ${result.sent}. Skipped ${result.skipped} who already had it or opted out.${result.failed ? ` ${result.failed} failed, press send again to retry them.` : ''}`,
      )
      void queryClient.invalidateQueries({ queryKey: ['admin', 'saturday-list'] })
    },
    onError: (err) => {
      setConfirming(false)
      setMessage(err instanceof Error ? err.message : 'The email could not be sent.')
    },
  })

  if (access === 'loading') {
    return <main className="min-h-screen bg-background text-foreground px-6 sm:px-12 py-16 text-sm text-muted-foreground">Checking access…</main>
  }
  if (access !== 'admin') {
    return (
      <main className="min-h-screen bg-background text-foreground px-6 sm:px-12 py-16">
        <h1 className="display-condensed text-3xl">{access === 'out' ? 'Sign in required' : 'No access'}</h1>
        <p className="mt-2 text-sm text-muted-foreground max-w-md">
          {access === 'out'
            ? 'The Saturday list is private. Sign in with an admin email on the roster page, then come back.'
            : 'That account is not on the GRYT admin list.'}
        </p>
        <Link to="/admin/roster" className="mt-6 inline-block text-sm text-foreground underline">
          Go to admin sign-in
        </Link>
      </main>
    )
  }

  const pending = data ? data.totals.runners - data.totals.sent : 0

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="border-b border-foreground/10 px-6 sm:px-12 py-8">
        <p className="eyebrow eyebrow-blue">Private · admin only</p>
        <h1 className="display-condensed text-4xl sm:text-5xl mt-2">Saturday list</h1>
        {data && (
          <p className="mt-2 text-base text-foreground">
            GRYT Run #{data.run.runNumber} · {data.run.dateLabel} · {data.run.timeLabel}
          </p>
        )}
        <p className="mt-2 text-sm text-muted-foreground max-w-xl">
          Everyone who RSVP'd for this Saturday with an email, and the pace they picked. The run-day email goes only to
          these runners, once each.
        </p>
        <Link to="/admin/roster" className="mt-3 inline-block text-sm text-foreground underline">
          Back to full roster
        </Link>
      </div>

      {isLoading && <div className="px-6 sm:px-12 py-12 text-muted-foreground text-sm">Loading list…</div>}
      {error && (
        <div role="alert" className="px-6 sm:px-12 py-12 text-sm text-red-700">
          {error instanceof Error ? error.message : "Couldn't load the list."}
        </div>
      )}

      {data && (
        <>
          <div className="px-6 sm:px-12 py-6 border-b border-foreground/10">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              {data.totals.runners} signed up · {data.totals.heads} heads · {data.totals.sent} already emailed
            </p>
            {data.paceCounts.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2">
                {data.paceCounts.map((p) => (
                  <li key={p.label} className="border border-foreground/20 px-3 py-1.5 text-sm">
                    <span className="font-semibold">{p.count}</span> {p.label}
                  </li>
                ))}
              </ul>
            )}
            {data.noEmailCount > 0 && (
              <p className="mt-3 text-sm text-muted-foreground">
                {data.noEmailCount} older signup{data.noEmailCount === 1 ? '' : 's'} gave a phone number instead of an
                email and cannot be emailed.
              </p>
            )}
          </div>

          <section className="px-6 sm:px-12 py-6 border-b border-foreground/10 max-w-2xl">
            <h2 className="display-condensed text-2xl">Run-day email</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Sends the time, meeting spot and each runner's pace. Add a short note about today's run if you need one.
            </p>
            <label htmlFor="run-day-note" className="mt-4 block text-xs font-bold uppercase tracking-wider">
              Note for today's run <span className="normal-case font-normal text-muted-foreground">Optional</span>
            </label>
            <textarea
              id="run-day-note"
              value={note}
              onChange={(e) => setNote(e.target.value.slice(0, RUN_DAY_NOTE_MAX))}
              rows={3}
              placeholder="Cold one today. Layers and gloves."
              className="mt-1.5 w-full bg-background border border-foreground/20 px-3 py-2 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground"
            />
            <p className="text-xs text-muted-foreground">
              {note.length}/{RUN_DAY_NOTE_MAX}. Run details only, no promotions.
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => send.mutate('test')}
                disabled={send.isPending}
                className="min-h-12 border border-foreground px-4 text-sm font-bold uppercase tracking-wider disabled:opacity-50"
              >
                Send a test to me
              </button>
              {!confirming ? (
                <button
                  type="button"
                  onClick={() => {
                    setMessage(null)
                    setConfirming(true)
                  }}
                  disabled={!data.canSend || pending === 0 || send.isPending}
                  className="min-h-12 bg-blue text-ink px-4 text-sm font-bold uppercase tracking-wider disabled:opacity-50"
                >
                  Send run-day email to {pending}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => send.mutate('all')}
                    disabled={send.isPending}
                    className="min-h-12 bg-ink text-paper px-4 text-sm font-bold uppercase tracking-wider disabled:opacity-50"
                  >
                    {send.isPending ? 'Sending…' : `Yes, email ${pending} runner${pending === 1 ? '' : 's'} now`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirming(false)}
                    disabled={send.isPending}
                    className="min-h-12 border border-foreground/30 px-4 text-sm font-bold uppercase tracking-wider"
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
            {!data.canSend && data.sendBlockedReason && (
              <p className="mt-3 text-sm text-foreground">{data.sendBlockedReason}</p>
            )}
            {data.canSend && pending === 0 && data.totals.runners > 0 && (
              <p className="mt-3 text-sm text-foreground">Everyone on this list already has today's email.</p>
            )}
            <p role="status" aria-live="polite" className="mt-3 text-sm font-semibold text-foreground">
              {message}
            </p>
          </section>

          <div className="divide-y divide-foreground/5">
            {data.entries.map((row) => (
              <div key={row.email} className="px-6 sm:px-12 py-4 flex flex-wrap items-start gap-x-6 gap-y-2">
                <div className="flex-1 min-w-[200px]">
                  <div className="font-medium">
                    {row.name}
                    {row.firstTimer && (
                      <span className="ml-2 bg-blue text-ink px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                        First time
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 break-all">{row.email}</div>
                </div>
                <div className="text-sm min-w-[130px]">
                  <div>{row.pace ?? 'Pace not given'}</div>
                  {row.partySize > 1 && (
                    <div className="text-xs text-muted-foreground">Bringing {row.partySize - 1}</div>
                  )}
                </div>
                <div className="text-xs min-w-[110px] text-muted-foreground">
                  {row.runDayEmailSent ? 'Run-day email sent' : 'Not emailed yet'}
                </div>
              </div>
            ))}
            {data.entries.length === 0 && (
              <div className="px-6 sm:px-12 py-12 text-muted-foreground text-sm">No signups for this Saturday yet.</div>
            )}
          </div>
        </>
      )}
    </main>
  )
}
