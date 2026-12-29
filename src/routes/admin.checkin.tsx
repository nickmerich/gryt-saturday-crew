import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CheckinMutationResponse, CheckinPerson, CheckinResponse } from "@/lib/checkin/types";
import { adminDefaultRunDate, recentRunDates } from "@/lib/checkin/run-dates";
import {
  SCORE_TARGET,
  checkinScore,
  mondayBringers,
  mondayFirstTimers,
  mondayListText,
} from "@/lib/checkin/monday-list";
import { runNumberForDate } from "@/lib/run-schedule";
import { CheckinQr } from "@/components/site/CheckinQr";
import { CheckinAdminGate } from "@/components/site/CheckinAdminGate";
import { checkinAuthHeaders } from "@/lib/checkin/admin-client";
import {
  checkinEmptyMessage,
  armedUndoMatches,
  errorRowKey,
  keepArmedUndo,
  type ArmedUndo,
  namesToTarget,
  UNDO_CONFIRM_MS,
  partyGuestLabel,
  writeSection,
} from "@/lib/admin/organizer-ui";

export const Route = createFileRoute("/admin/checkin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin · Saturday check-in · gryt" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: () => (
    <CheckinAdminGate>
      <CheckinPage />
    </CheckinAdminGate>
  ),
  errorComponent: ({ error }) => (
    <div className="min-h-screen bg-background text-foreground p-12">
      <h1 className="display-condensed text-3xl">Check-in error</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {error instanceof Error ? error.message : String(error)}
      </p>
    </div>
  ),
  notFoundComponent: () => <div className="p-12 text-foreground">Not found.</div>,
});

const dayFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  weekday: "long",
  month: "short",
  day: "numeric",
});
const shortFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
});

const timeFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "numeric",
  minute: "2-digit",
});

const dateLabel = (localDate: string) => dayFmt.format(new Date(`${localDate}T12:00:00Z`));

async function fetchCheckin(date: string): Promise<CheckinResponse> {
  const response = await fetch(`/api/admin/checkin?date=${encodeURIComponent(date)}`, {
    headers: await checkinAuthHeaders(),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || "Request failed.");
  return body;
}

async function postCheckin(payload: Record<string, unknown>): Promise<CheckinMutationResponse> {
  const response = await fetch("/api/admin/checkin", {
    method: "POST",
    headers: { ...(await checkinAuthHeaders()), "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await response.json();
  if (!response.ok) {
    const error = new Error(body.error || "That change did not save.") as Error & {
      sharedContactWith?: string;
    };
    if (typeof body.sharedContactWith === "string")
      error.sharedContactWith = body.sharedContactWith;
    throw error;
  }
  return body;
}

function Count({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="border border-foreground/15 bg-background px-3 py-3 text-center">
      <div className="display-condensed text-[34px] leading-none text-foreground tabular-nums">{value}</div>
      <div className="mt-1 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </div>
    </div>
  );
}

const input =
  "bg-background border-2 border-foreground/20 px-3 py-3 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ink";
const primary =
  "bg-blue text-ink border-2 border-ink px-4 py-3 text-sm font-semibold uppercase tracking-wider disabled:opacity-50";
const ghost =
  "border-2 border-foreground/25 px-4 py-3 text-sm font-medium uppercase tracking-wider text-foreground";

function isFirstTimer(p: CheckinPerson) {
  return p.firstTimeAnswer === true || (p.firstTimeAnswer === null && p.firstTimer);
}

function CheckinPage() {
  const [date, setDate] = useState(() => adminDefaultRunDate());
  const dates = useMemo(() => recentRunDates(6), []);
  const [trailhead, setTrailhead] = useState(false);
  const [q, setQ] = useState("");
  const [onlyMissing, setOnlyMissing] = useState(false);
  const [notice, setNotice] = useState("");
  // Person key whose undo is waiting for a second tap. UI state only.
  const [confirmUndo, setConfirmUndo] = useState<ArmedUndo | null>(null);
  // Focus goes to Keep when an undo is armed, and back to that row's Undo when it is dismissed.
  const undoButtons = useRef(new Map<string, HTMLButtonElement>());
  const keepButton = useRef<HTMLButtonElement | null>(null);
  const undoGroup = useRef<HTMLDivElement | null>(null);
  const [restoreUndoKey, setRestoreUndoKey] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const queryKey = ["admin", "checkin", date];

  const { data, isLoading, error, isFetching } = useQuery({
    queryKey,
    queryFn: () => fetchCheckin(date),
    retry: false,
    refetchInterval: trailhead ? 10_000 : 30_000,
  });

  const mutation = useMutation({
    // Every write carries the run date shown on screen, so nothing ever lands on another week.
    mutationFn: (payload: Record<string, unknown>) => postCheckin({ ...payload, date }),
    onSuccess: (body) => {
      if (body.extrasSaved === false)
        setNotice("Saved the name. First-timer tracking needs the database update.");
      else if (body.similarName)
        setNotice(
          "Saved. Someone with the same name is already on the list, check for a duplicate.",
        );
      else setNotice("");
      return queryClient.invalidateQueries({ queryKey });
    },
  });

  const filtered = useMemo(() => {
    const rows = data?.people ?? [];
    const query = q.trim().toLowerCase();
    return rows.filter((row) => {
      if (onlyMissing && row.checkedIn) return false;
      if (!query) return true;
      return row.name.toLowerCase().includes(query) || row.contact.toLowerCase().includes(query);
    });
  }, [data, q, onlyMissing]);

  // An armed undo disarms when the list changes under it, the view changes, or after a pause.
  // A refresh only disarms; it never moves focus.
  useEffect(() => {
    setConfirmUndo((armed) => keepArmedUndo(armed, data?.people ?? [], data?.editable ?? false));
  }, [data]);
  useEffect(() => {
    setConfirmUndo(null);
  }, [q, onlyMissing]);
  useEffect(() => {
    if (confirmUndo === null) return;
    keepButton.current?.focus();
    const { key } = confirmUndo;
    const timer = setTimeout(() => {
      // Bring focus back only if it is still inside the question.
      const inside = undoGroup.current?.contains(document.activeElement) ?? false;
      setConfirmUndo(null);
      if (inside) setRestoreUndoKey(key);
    }, UNDO_CONFIRM_MS);
    return () => clearTimeout(timer);
  }, [confirmUndo]);
  useEffect(() => {
    if (restoreUndoKey === null) return;
    undoButtons.current.get(restoreUndoKey)?.focus();
    setRestoreUndoKey(null);
  }, [restoreUndoKey]);
  const dismissUndo = (key: string) => {
    setConfirmUndo(null);
    setRestoreUndoKey(key);
  };

  const event = data?.event;
  const firstTimersHere = useMemo(
    () =>
      (data?.people ?? [])
        .filter((p) => p.checkedIn && isFirstTimer(p))
        .sort((a, b) => (b.checkedInAt ?? "").localeCompare(a.checkedInAt ?? "")),
    [data],
  );
  const editable = data?.editable ?? false;
  // Where the last write came from, so its message shows next to what was tapped.
  const lastWrite = mutation.variables as Record<string, unknown> | undefined;
  const lastSection = writeSection(lastWrite);
  const pendingKey =
    mutation.isPending && typeof lastWrite?.personKey === "string" ? lastWrite.personKey : null;
  const errorKey = mutation.isError ? errorRowKey(lastWrite, filtered.map((row) => row.key)) : null;
  const sharedContactError =
    mutation.isError &&
    (mutation.error as Error & { sharedContactWith?: string }).sharedContactWith !== undefined;
  const errorText = mutation.isError ? `${(mutation.error as Error).message} Nothing was saved, tap again.` : "";
  const showPageError =
    mutation.isError &&
    !sharedContactError &&
    errorKey === null &&
    lastSection !== "paper" &&
    lastSection !== "headcount";
  const showPageNotice = notice !== "" && lastSection !== "paper";

  return (
    <main className="min-h-screen bg-background text-foreground pb-24">
      <div className="border-b border-foreground/10 px-5 sm:px-12 py-6">
        <p className="eyebrow eyebrow-blue">Private · admin only</p>
        <h1 className="display-condensed text-3xl sm:text-4xl mt-2">Saturday check-in</h1>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label htmlFor="run-date" className="text-sm font-semibold uppercase tracking-wider">
            Run
          </label>
          <select
            id="run-date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setNotice("");
              setConfirmUndo(null);
            }}
            className={`${input} py-2.5 min-w-0 flex-1 max-w-xs`}
          >
            {dates.map((d) => (
              <option key={d} value={d}>
                Run #{runNumberForDate(d)} · Sat {shortFmt.format(new Date(`${d}T12:00:00Z`))}
              </option>
            ))}
          </select>
        </div>
        {event && (
          <p className="mt-2 text-sm text-muted-foreground">
            Run #{event.runNumber} · {dateLabel(event.localDate)} ·{" "}
            {timeFmt.format(new Date(event.startUtc))}
            {event.status !== "scheduled" ? ` · ${event.status}` : ""}
          </p>
        )}
        {data && !editable && data.editableReason && (
          <p className="mt-2 text-sm text-foreground bg-amber-50 border-l-4 border-amber-500 px-3 py-2">
            {data.editableReason} You can look, but not add names.
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTrailhead((v) => !v)}
            aria-pressed={trailhead}
            className={
              trailhead
                ? "bg-ink text-white border-2 border-ink px-4 py-3 text-sm font-semibold uppercase tracking-wider"
                : primary
            }
          >
            {trailhead ? "Leave trailhead mode" : "Trailhead mode"}
          </button>
          <Link to="/admin/checkin/sign" search={{ date }} className={ghost}>
            Print trailhead sign
          </Link>
          <Link to="/admin/checkin/sheet" search={{ date }} className={ghost}>
            Print paper sheet
          </Link>
          <Link
            to="/admin/roster"
            className="px-1 py-3 text-sm uppercase tracking-wider text-foreground underline"
          >
            Full roster
          </Link>
        </div>
      </div>

      {data?.tracking === "needs-update" && (
        <div className="px-5 sm:px-12 py-3 text-sm text-foreground bg-amber-50 border-b border-amber-300">
          First-timer tracking needs the database update. Names still save; first time, brought by
          and headcount will start saving once it is applied.
        </div>
      )}
      {data?.tracking === "unavailable" && (
        <div className="px-5 sm:px-12 py-3 text-sm text-foreground bg-amber-50 border-b border-amber-300">
          Could not check first-timer tracking right now. Names still save.
        </div>
      )}

      {trailhead && (
        <section aria-label="Trailhead mode" className="border-b border-foreground/10">
          <CheckinQr large defaultOpen />
          {data && (
            <div className="px-5 sm:px-12 py-4 grid grid-cols-2 gap-3">
              <Count value={data.totals.present} label="Here now" />
              <Count value={data.totals.firstTimers} label="First-timers" />
            </div>
          )}
          <div className="px-5 sm:px-12 pb-5">
            <h2 className="display-condensed text-2xl">First-timers here</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Greet them by name and pair a buddy. Newest first.
            </p>
            {firstTimersHere.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No first-timers checked in yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-foreground/10 border-y border-foreground/10">
                {firstTimersHere.map((p) => (
                  <li key={p.key} className="py-3 flex items-baseline justify-between gap-3">
                    <span className="text-lg font-semibold break-words min-w-0">{p.name}</span>
                    <span className="text-sm text-muted-foreground text-right shrink-0 max-w-[45%] break-words">
                      {p.broughtBy ? `with ${p.broughtBy}` : "No bringer listed"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {data && (
        <dl
          aria-label="Counts for this run"
          className="px-5 sm:px-12 py-3 flex flex-wrap gap-x-6 gap-y-1 text-sm tabular-nums border-b border-foreground/10"
        >
          {(
            [
              ["Here now", data.totals.present],
              ["First-timers", data.totals.firstTimers],
              ["Walk-in / paper", data.totals.walkIns],
              ["No waiver", data.totals.missingWaiver],
              ["RSVP not in", data.totals.notYetIn],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="flex items-baseline gap-1.5">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-semibold text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {showPageNotice && (
        <div
          role="status"
          className="px-5 sm:px-12 py-3 text-sm text-foreground bg-blue-tint border-b border-blue"
        >
          {notice}
        </div>
      )}
      {showPageError && (
        <div role="alert" className="px-5 sm:px-12 py-3 text-sm text-red-700">
          {errorText}
        </div>
      )}

      <div className="px-5 sm:px-12 py-4 flex flex-wrap items-center gap-3 border-y border-foreground/10">
        <label htmlFor="checkin-search" className="sr-only">
          Search runners
        </label>
        <input
          id="checkin-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name or contact…"
          className={`${input} min-w-[200px] flex-1`}
        />
        <button
          type="button"
          onClick={() => setOnlyMissing((v) => !v)}
          aria-pressed={onlyMissing}
          className={`px-3 py-3 text-xs uppercase tracking-wider border-2 ${
            onlyMissing ? "bg-blue text-ink border-ink" : "border-foreground/20 text-foreground"
          }`}
        >
          {onlyMissing ? "✓ " : ""}Not in yet
        </button>
        {isFetching && (
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
            Syncing…
          </span>
        )}
      </div>

      {isLoading && (
        <div className="px-5 sm:px-12 py-10 text-sm text-muted-foreground">Loading the list…</div>
      )}
      {error && (
        <div className="px-5 sm:px-12 py-10 text-sm text-red-700">
          {error instanceof Error ? error.message : "Couldn't load the check-in list."}
        </div>
      )}

      {data && (
        <div className="divide-y divide-foreground/10">
          {filtered.map((row) => (
            <div key={row.key} className="px-5 sm:px-12 py-3">
              <div className="flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium break-words">{row.name}</span>
                    {isFirstTimer(row) && (
                      <span className="px-1.5 py-0.5 text-[11px] uppercase tracking-wider bg-blue text-ink">
                        First run
                      </span>
                    )}
                    {(row.source === "walk-in" || row.source === "paper") && (
                      <span className="px-1.5 py-0.5 text-[11px] uppercase tracking-wider bg-foreground/10">
                        {row.source === "paper" ? "Paper" : "Walk-in"}
                      </span>
                    )}
                    {row.source === "self" && (
                      <span className="px-1.5 py-0.5 text-[11px] uppercase tracking-wider bg-foreground/10">
                        Scanned in
                      </span>
                    )}
                    {row.streakCurrent > 1 && (
                      <span className="px-1.5 py-0.5 text-[11px] uppercase tracking-wider border border-blue text-foreground">
                        {row.streakCurrent} in a row
                      </span>
                    )}
                    {!row.waiverSignedOn && (
                      <span className="px-1.5 py-0.5 text-[11px] uppercase tracking-wider bg-amber-100 text-amber-900">
                        No waiver
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 break-all">
                    {row.contact || "No contact given"}
                    {row.partySize > 1 ? ` · ${partyGuestLabel(row.partySize)}` : ""}
                    {row.broughtBy ? ` · brought by ${row.broughtBy}` : ""}
                  </div>
                </div>
                {row.checkedIn ? (
                  armedUndoMatches(confirmUndo, row, editable) ? (
                    <div
                      ref={undoGroup}
                      role="group"
                      aria-label={`Undo check-in for ${row.name}?`}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") {
                          e.preventDefault();
                          dismissUndo(row.key);
                        }
                      }}
                      className="shrink-0 flex items-center gap-2"
                    >
                      <span id={`undo-q-${encodeURIComponent(row.key)}`} className="sr-only">
                        Undo check-in for {row.name}?
                      </span>
                      <button
                        type="button"
                        aria-describedby={`undo-q-${encodeURIComponent(row.key)}`}
                        disabled={mutation.isPending || !editable}
                        onClick={() => {
                          setConfirmUndo(null);
                          mutation.mutate({ action: "undo", personKey: row.key });
                        }}
                        className="min-h-11 border-2 border-ink bg-ink text-white px-3 text-xs font-semibold uppercase tracking-wider disabled:opacity-50"
                      >
                        Yes, undo
                      </button>
                      <button
                        ref={keepButton}
                        type="button"
                        aria-describedby={`undo-q-${encodeURIComponent(row.key)}`}
                        onClick={() => dismissUndo(row.key)}
                        className="min-h-11 border-2 border-foreground/25 px-3 text-xs uppercase tracking-wider text-foreground"
                      >
                        Keep
                      </button>
                    </div>
                  ) : (
                    <div className="shrink-0 flex items-center gap-1">
                      <span className="inline-flex min-h-11 items-center border-2 border-green-700 bg-green-50 text-green-900 px-3 text-xs uppercase tracking-wider">
                        <span aria-hidden="true">✓&nbsp;</span>Here
                      </span>
                      {pendingKey === row.key ? (
                        <span role="status" className="min-w-11 px-2 text-xs uppercase tracking-wider text-muted-foreground">
                          Saving…
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={mutation.isPending || !editable}
                          ref={(el) => {
                            if (el) undoButtons.current.set(row.key, el);
                            else undoButtons.current.delete(row.key);
                          }}
                          onClick={() =>
                            setConfirmUndo({ key: row.key, name: row.name, checkedInAt: row.checkedInAt })
                          }
                          aria-label={`Undo check-in for ${row.name}`}
                          className="min-h-11 min-w-11 px-2 text-xs uppercase tracking-wider text-foreground underline underline-offset-4 disabled:opacity-50"
                        >
                          Undo
                        </button>
                      )}
                    </div>
                  )
                ) : (
                  <button
                    type="button"
                    disabled={mutation.isPending || !editable}
                    onClick={() => {
                      setConfirmUndo(null);
                      mutation.mutate({
                        action: "check-in",
                        personKey: row.key,
                        name: row.name,
                        contact: row.contact,
                      });
                    }}
                    className="shrink-0 min-w-[7.5rem] bg-blue text-ink border-2 border-ink px-4 py-3 text-xs font-semibold uppercase tracking-wider disabled:opacity-50"
                  >
                    {pendingKey === row.key ? "Saving…" : "Check in"}
                  </button>
                )}
              </div>
              {errorKey === row.key && (
                <p role="alert" className="mt-2 text-sm text-red-700">
                  {errorText}
                </p>
              )}
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="px-5 sm:px-12 py-10 text-sm text-muted-foreground">
              {checkinEmptyMessage({ total: data.people.length, query: q, onlyMissing, editable })}
            </div>
          )}
        </div>
      )}

      {data && editable && (
        <details className="border-t border-foreground/10">
          <summary className="px-5 sm:px-12 py-4 min-h-12 cursor-pointer text-sm font-semibold uppercase tracking-wider">
            Paper entry: add from the clipboard
          </summary>
          <PaperEntry
            pending={mutation.isPending}
            onAdd={(entry, done, onSharedContact) =>
              mutation.mutate(
                { action: "paper", ...entry },
                {
                  onSuccess: done,
                  onError: (e) => {
                    const holder = (e as Error & { sharedContactWith?: string }).sharedContactWith;
                    if (holder !== undefined) onSharedContact(holder);
                  },
                },
              )
            }
          />
          {lastSection === "paper" && notice && (
            <p role="status" className="px-5 sm:px-12 pb-4 text-sm text-foreground">
              {notice}
            </p>
          )}
          {lastSection === "paper" && mutation.isError && !sharedContactError && (
            <p role="alert" className="px-5 sm:px-12 pb-4 text-sm text-red-700">
              {errorText}
            </p>
          )}
        </details>
      )}

      {data && (
        <details className="border-t border-foreground/10">
          <summary className="px-5 sm:px-12 py-4 min-h-12 cursor-pointer text-sm font-semibold uppercase tracking-wider">
            After the run: headcount, score and Monday list
          </summary>
          <ScoreAndMonday
            data={data}
            editable={editable}
            pending={mutation.isPending}
            onHeadcount={(headcount) => mutation.mutate({ action: "headcount", headcount })}
            headcountError={lastSection === "headcount" && mutation.isError ? errorText : ""}
          />
        </details>
      )}
    </main>
  );
}

type Entry = {
  name: string;
  contact: string;
  firstTimer: boolean | null;
  broughtBy: string | null;
  sharedContact?: boolean;
  confirmSame?: boolean;
};

/** Fast paper entry: type, Enter, repeat. Focus returns to the name field after each add. */
function PaperEntry({
  pending,
  onAdd,
}: {
  pending: boolean;
  onAdd: (entry: Entry, done: () => void, onSharedContact: (holder: string) => void) => void;
}) {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [firstTimer, setFirstTimer] = useState<boolean | null>(null);
  const [broughtBy, setBroughtBy] = useState("");
  const [added, setAdded] = useState(0);
  // Set when the email or phone already belongs to a different name on this run.
  const [sharedWith, setSharedWith] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  const send = (mode: "new" | "shared" | "same") => {
    if (!name.trim()) return;
    setSharedWith(null);
    onAdd(
      {
        name,
        contact,
        firstTimer,
        broughtBy: broughtBy.trim() || null,
        sharedContact: mode === "shared",
        confirmSame: mode === "same",
      },
      () => {
        setName("");
        setContact("");
        setFirstTimer(null);
        setBroughtBy("");
        setAdded((n) => n + 1);
        nameRef.current?.focus();
      },
      (holder) => setSharedWith(holder),
    );
  };

  const choice = (value: boolean) =>
    `min-h-[48px] flex-1 border-2 text-sm font-semibold uppercase tracking-wider ${
      firstTimer === value ? "border-ink bg-ink text-white" : "border-foreground/25 text-foreground"
    }`;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        send("new");
      }}
      className="border-b border-foreground/10 px-5 sm:px-12 py-6"
    >
      <p className="eyebrow eyebrow-blue">From the clipboard, or someone without a phone</p>
      <h2 className="display-condensed text-2xl mt-1">Paper entry</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="paper-name"
            className="block text-xs font-semibold uppercase tracking-wider mb-1"
          >
            Name
          </label>
          <input
            id="paper-name"
            ref={nameRef}
            value={name}
            maxLength={80}
            autoComplete="off"
            onChange={(e) => setName(e.target.value)}
            placeholder="First and last name"
            className={`${input} w-full`}
          />
        </div>
        <div>
          <label
            htmlFor="paper-contact"
            className="block text-xs font-semibold uppercase tracking-wider mb-1"
          >
            Email or phone (optional)
          </label>
          <input
            id="paper-contact"
            value={contact}
            maxLength={254}
            autoComplete="off"
            onChange={(e) => setContact(e.target.value)}
            className={`${input} w-full`}
          />
        </div>
        <fieldset>
          <legend className="block text-xs font-semibold uppercase tracking-wider mb-1">
            First time?
          </legend>
          <div className="flex gap-2">
            <button
              type="button"
              aria-pressed={firstTimer === true}
              onClick={() => setFirstTimer(firstTimer === true ? null : true)}
              className={choice(true)}
            >
              Yes
            </button>
            <button
              type="button"
              aria-pressed={firstTimer === false}
              onClick={() => setFirstTimer(firstTimer === false ? null : false)}
              className={choice(false)}
            >
              No
            </button>
          </div>
        </fieldset>
        <div>
          <label
            htmlFor="paper-brought"
            className="block text-xs font-semibold uppercase tracking-wider mb-1"
          >
            Brought by (optional)
          </label>
          <input
            id="paper-brought"
            value={broughtBy}
            maxLength={80}
            autoComplete="off"
            onChange={(e) => setBroughtBy(e.target.value)}
            className={`${input} w-full`}
          />
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button type="submit" disabled={pending || !name.trim()} className={primary}>
          Add name
        </button>
        {added > 0 && (
          <span className="text-sm text-muted-foreground">{added} added this session</span>
        )}
      </div>
      {sharedWith !== null && (
        <div
          role="alert"
          className="mt-3 border-l-4 border-amber-500 bg-amber-50 px-3 py-3 text-sm text-foreground"
        >
          <p>
            That email or phone is already checked in as <strong>{sharedWith || "someone"}</strong>.
            Nothing was changed.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className={primary} onClick={() => send("shared")}>
              Different person, add them
            </button>
            <button type="button" className={ghost} onClick={() => send("same")}>
              Same person, update them
            </button>
            <button
              type="button"
              className={ghost}
              onClick={() => {
                setSharedWith(null);
                nameRef.current?.focus();
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      <p className="mt-2 text-sm text-muted-foreground">
        Press Enter to add. Same email or phone and name as a scan updates that person instead of
        adding a second row. A shared family email asks first. Everyone still needs a signed waiver
        before they run.
      </p>
    </form>
  );
}

function ScoreAndMonday({
  data,
  editable,
  pending,
  onHeadcount,
  headcountError,
}: {
  data: CheckinResponse;
  editable: boolean;
  pending: boolean;
  onHeadcount: (n: number) => void;
  headcountError: string;
}) {
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");
  const named = data.totals.present;
  const score = checkinScore(named, data.headcount);
  const firstTimers = mondayFirstTimers(data.people);
  const bringers = mondayBringers(data.people);
  const text = mondayListText({
    runNumber: data.event.runNumber,
    dateLabel: dateLabel(data.event.localDate),
    people: data.people,
    headcount: data.headcount,
  });
  const canSaveHeadcount = editable && data.tracking === "ready";

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("done");
    } catch {
      setCopied("failed");
    }
  }

  return (
    <>
      <section className="border-b border-foreground/10 px-5 sm:px-12 py-6">
        <p className="eyebrow eyebrow-blue">Did we name everyone?</p>
        <h2 className="display-condensed text-2xl mt-1">Headcount and score</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const n = Number(draft);
            if (Number.isInteger(n) && n >= 0) onHeadcount(n);
          }}
          className="mt-3 flex flex-wrap items-end gap-3"
        >
          <div>
            <label
              htmlFor="headcount"
              className="block text-xs font-semibold uppercase tracking-wider mb-1"
            >
              Headcount (people you counted)
            </label>
            <input
              id="headcount"
              type="number"
              inputMode="numeric"
              min={0}
              max={1000}
              value={draft}
              placeholder={data.headcount !== null ? String(data.headcount) : "e.g. 50"}
              onChange={(e) => setDraft(e.target.value)}
              disabled={!canSaveHeadcount}
              className={`${input} w-40`}
            />
          </div>
          <button
            type="submit"
            disabled={!canSaveHeadcount || pending || draft === ""}
            className={primary}
          >
            Save headcount
          </button>
        </form>
        {headcountError && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {headcountError}
          </p>
        )}
        <div className="mt-5 border-2 border-foreground/15 px-4 py-4">
          <div className="flex items-baseline justify-between gap-3 flex-wrap">
            <div className="display-condensed text-5xl leading-none">
              {score === null ? "--" : `${score}%`}
            </div>
            <div className="text-sm text-foreground">
              {named} named
              {data.headcount !== null
                ? ` of ${data.headcount} counted`
                : ", headcount not entered"}
            </div>
          </div>
          <div className="relative mt-3 h-3 bg-foreground/10" aria-hidden="true">
            <div
              className="absolute inset-y-0 left-0 bg-blue"
              style={{ width: `${Math.min(100, score ?? 0)}%` }}
            />
            <div
              className="absolute inset-y-[-4px] w-0.5 bg-ink"
              style={{ left: `${SCORE_TARGET}%` }}
            />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Target {SCORE_TARGET}%.{" "}
            {score === null
              ? ""
              : score >= SCORE_TARGET
                ? "On target."
                : `${namesToTarget(data.headcount, named, SCORE_TARGET)} more names to hit it.`}
          </p>
        </div>
      </section>

      <section className="border-b border-foreground/10 px-5 sm:px-12 py-6">
        <p className="eyebrow eyebrow-blue">Follow up within 24 hours</p>
        <div className="mt-1 flex items-center justify-between gap-3 flex-wrap">
          <h2 className="display-condensed text-2xl">Monday list</h2>
          <button type="button" onClick={copy} className={primary}>
            {copied === "done" ? "Copied" : "Copy list"}
          </button>
        </div>
        {copied === "failed" && (
          <p className="mt-2 text-sm text-red-700">
            Copy did not work. Select the text below instead.
          </p>
        )}
        <h3 className="mt-4 text-sm font-semibold uppercase tracking-wider">
          First-timers ({firstTimers.length})
        </h3>
        {firstTimers.length === 0 ? (
          <p className="mt-1 text-sm text-muted-foreground">None recorded yet.</p>
        ) : (
          <ul className="mt-2 divide-y divide-foreground/10 border-y border-foreground/10">
            {firstTimers.map((p) => (
              <li key={p.key} className="py-2.5">
                <div className="font-medium break-words">{p.name}</div>
                <div className="text-sm text-muted-foreground break-all">
                  {p.contact || "No contact given"}
                  {p.broughtBy ? ` · brought by ${p.broughtBy}` : ""}
                </div>
              </li>
            ))}
          </ul>
        )}
        <h3 className="mt-5 text-sm font-semibold uppercase tracking-wider">
          Brought someone ({bringers.length})
        </h3>
        {bringers.length === 0 ? (
          <p className="mt-1 text-sm text-muted-foreground">None recorded yet.</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {bringers.map((b) => (
              <li key={b.name} className="text-sm break-words">
                <span className="font-medium">{b.name}</span> brought {b.brought.join(", ")}
              </li>
            ))}
          </ul>
        )}
        <label
          htmlFor="monday-text"
          className="mt-5 block text-xs font-semibold uppercase tracking-wider mb-1"
        >
          Plain text
        </label>
        <textarea
          id="monday-text"
          readOnly
          value={text}
          rows={8}
          className="w-full bg-background border-2 border-foreground/15 px-3 py-2 text-sm font-mono text-foreground"
        />
      </section>
    </>
  );
}
