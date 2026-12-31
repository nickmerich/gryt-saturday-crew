import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { encodePayload, formatDuration } from "@/lib/timer-share";
import { guardTimerUnload, nextRemovalPrompt, shouldWarnBeforeLeaving } from "@/lib/timer-guard";


export const Route = createFileRoute("/timer")({
  head: () => ({
    meta: [
      { title: "GRYT Event Timer" },
      {
        name: "description",
        content:
          "Simple, no-nonsense event timer for GRYT Run Club Saturday runs — start the clock, capture finishes, share results.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: TimerPage,
});

// ---------- Types ----------
type Participant = {
  id: string;
  name: string;
  bib?: string;
  finishMs: number | null; // ms elapsed from event start when they crossed
};

// ---------- Helpers ----------



function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function EventClock({ startAt }: { startAt: number | null }) {
  const [now, setNow] = useState<number>(() => Date.now());
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (startAt === null) return;
    let mounted = true;
    const tick = () => {
      if (!mounted) return;
      setNow(Date.now());
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      mounted = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [startAt]);

  const elapsedMs = startAt === null ? 0 : Math.max(0, now - startAt);

  return (
    <div
      className={`inline-block font-condensed text-6xl sm:text-8xl tabular-nums tracking-tight border-b-[6px] ${
        startAt === null ? "text-muted-foreground border-transparent" : "text-ink border-blue"
      }`}
    >
      {formatDuration(elapsedMs)}
    </div>
  );
}

// ---------- Page ----------
function TimerPage() {
  // Event metadata
  const [eventTitle, setEventTitle] = useState("Saturday Run");
  // Event clock
  const [startAt, setStartAt] = useState<number | null>(null);
  const [shareStatus, setShareStatus] = useState<"idle" | "copied">("idle");

  // Participants
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [bib, setBib] = useState("");

  const addParticipant = () => {
    const n = name.trim();
    if (!n) return;
    setParticipants((prev) => [
      ...prev,
      { id: uid(), name: n, bib: bib.trim() || undefined, finishMs: null },
    ]);
    setName("");
    setBib("");
  };

  const removeParticipant = (id: string) => {
    setParticipants((prev) => prev.filter((p) => p.id !== id));
  };

  const captureFinish = (id: string) => {
    if (startAt === null) return;
    const t = Date.now() - startAt;
    setConfirmRemove((current) => nextRemovalPrompt(current, id, "finish"));
    setParticipants((prev) =>
      prev.map((p) => (p.id === id ? { ...p, finishMs: t } : p)),
    );
  };

  const undoFinish = (id: string) => {
    setParticipants((prev) =>
      prev.map((p) => (p.id === id ? { ...p, finishMs: null } : p)),
    );
  };

  const startEvent = () => {
    if (startAt !== null) return;
    setStartAt(Date.now());
  };

  const resetEvent = () => {
    if (!confirm("Reset the clock and clear all finish times?")) return;
    setStartAt(null);
    setParticipants((prev) => prev.map((p) => ({ ...p, finishMs: null })));
  };

  const clearAll = () => {
    if (!confirm("Remove all participants and reset the event?")) return;
    setConfirmRemove(null);
    setStartAt(null);
    setParticipants([]);
  };

  const results = useMemo(() => {
    const finished = participants
      .filter((p): p is Participant & { finishMs: number } => p.finishMs !== null)
      .sort((a, b) => a.finishMs - b.finishMs);
    return finished;
  }, [participants]);

  const pending = participants.filter((p) => p.finishMs === null);
  const warnBeforeLeaving = shouldWarnBeforeLeaving(startAt, results.length);

  useEffect(() => {
    if (!warnBeforeLeaving) return;
    window.addEventListener("beforeunload", guardTimerUnload);
    return () => window.removeEventListener("beforeunload", guardTimerUnload);
  }, [warnBeforeLeaving]);

  const exportCsv = () => {
    const rows = [
      ["place", "bib", "name", "time"],
      ...results.map((p, i) => [
        String(i + 1),
        p.bib ?? "",
        p.name,
        formatDuration(p.finishMs),
      ]),
    ];
    const csv = rows
      .map((r) =>
        r
          .map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c))
          .join(","),
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gryt-results-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const buildShareUrl = () => {
    const payload = encodePayload({
      v: 1,
      title: eventTitle.trim() || "Saturday Run",
      startedAt: startAt,
      finishers: results.map((p) => ({
        n: p.name,
        b: p.bib,
        t: p.finishMs,
      })),
    });
    return `${window.location.origin}/timer/results#${payload}`;
  };

  const shareResults = async () => {
    if (results.length === 0) return;
    const url = buildShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setShareStatus("copied");
      setTimeout(() => setShareStatus("idle"), 2000);
    } catch {
      window.prompt("Copy this link:", url);
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground font-body">
      {/* Header */}
      <header className="border-b border-foreground/10 px-6 sm:px-10 py-6 flex items-center justify-between">
        <div>
          <h1 className="text-[11px] tracking-[0.22em] uppercase text-foreground/70 font-body font-normal">
            GRYT · Event Timer
          </h1>
          <input
            value={eventTitle}
            onChange={(e) => setEventTitle(e.target.value)}
            aria-label="Event title"
            className="font-condensed uppercase text-3xl sm:text-4xl mt-1 bg-transparent border-b border-transparent hover:border-foreground/20 focus:border-blue w-full max-w-md"
            style={{ letterSpacing: "0.01em" }}
          />

        </div>
        <a
          href="/"
          className="inline-flex min-h-11 min-w-11 items-center text-[11px] tracking-[0.22em] uppercase text-foreground/75 hover:text-foreground/70"
        >
          ← Back
        </a>
      </header>

      {/* Clock */}
      <section className="px-6 sm:px-10 py-10 border-b border-foreground/10">
        <div className="max-w-4xl mx-auto text-center">
          <div className="text-[10px] tracking-[0.3em] uppercase text-foreground/70 mb-3">
            Event Clock
          </div>
          <EventClock startAt={startAt} />
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {startAt === null ? (
              <button
                onClick={startEvent}
                disabled={participants.length === 0}
                className="px-6 py-3 bg-blue text-ink font-condensed uppercase tracking-widest text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-foreground hover:text-background transition-colors"
              >
                Start Event
              </button>
            ) : (
              <button
                onClick={resetEvent}
                className="px-6 py-3 border border-foreground/30 text-foreground font-condensed uppercase tracking-widest text-sm hover:border-blue hover:text-foreground/70 transition-colors"
              >
                Reset Clock
              </button>
            )}
            <button
              onClick={clearAll}
              className="px-6 py-3 border border-foreground/10 text-foreground/70 font-condensed uppercase tracking-widest text-sm hover:text-foreground hover:border-foreground/30 transition-colors"
            >
              Clear All
            </button>
          </div>
          {startAt !== null && (
            <div className="mt-4 text-[10px] tracking-[0.25em] uppercase text-foreground/70">
              Started {new Date(startAt).toLocaleTimeString("en-US")}
            </div>
          )}
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-6 sm:px-10 py-10 grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Participants */}
        <section>
          <SectionHeader
            eyebrow="01 · Roster"
            title={`Participants (${participants.length})`}
          />

          <form
            onSubmit={(e) => {
              e.preventDefault();
              addParticipant();
            }}
            className="mt-6 grid grid-cols-[80px_minmax(0,1fr)_auto] items-end gap-2"
          >
            <div className="min-w-0">
              <label htmlFor="timer-bib" className="mb-1 block text-sm font-medium">Bib</label>
              <input
                id="timer-bib"
                value={bib}
                onChange={(e) => setBib(e.target.value)}
                className="w-full min-w-0 bg-background border border-n-500 px-3 py-2 min-h-11 text-base focus:border-ink"
                inputMode="numeric"
              />
            </div>
            <div className="min-w-0">
              <label htmlFor="timer-runner" className="mb-1 block text-sm font-medium">Runner name</label>
              <input
                id="timer-runner"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-w-0 bg-background border border-n-500 px-3 py-2 min-h-11 text-base focus:border-ink"
              />
            </div>
            <button
              type="submit"
              className="min-h-11 px-4 py-2 bg-paper text-ink border border-ink font-condensed uppercase tracking-widest text-xs hover:bg-blue transition-colors"
            >
              Add
            </button>
          </form>

          <ul className="mt-6 divide-y divide-foreground/10 border-y border-foreground/10">
            {pending.length === 0 && participants.length === 0 && (
              <li className="py-8 text-center text-foreground/70 text-sm">
                Add runners to begin.
              </li>
            )}
            {pending.map((p) => (
              <li
                key={p.id}
                className="py-3 flex flex-wrap items-center gap-3"
              >
                <span className="w-10 font-condensed text-foreground/70 tabular-nums text-sm">
                  {p.bib ?? "—"}
                </span>
                <span className="flex-1 truncate">{p.name}</span>
                <button
                  onClick={() => captureFinish(p.id)}
                  disabled={startAt === null}
                  className="min-h-11 px-5 py-2 bg-blue text-ink border-2 border-ink font-condensed font-bold uppercase tracking-widest text-sm disabled:opacity-30 disabled:cursor-not-allowed [@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-background transition-colors"
                >
                  Finish
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmRemove((current) => nextRemovalPrompt(current, p.id, "toggle"))}
                  aria-expanded={confirmRemove === p.id}
                  aria-label={confirmRemove === p.id ? `Cancel removing ${p.name}` : `Remove ${p.name}`}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center text-foreground/70 hover:text-foreground text-lg leading-none"
                >
                  ×
                </button>
                {confirmRemove === p.id && (
                  <div role="group" aria-label={`Remove ${p.name}?`} className="basis-full min-w-0 flex flex-wrap items-center gap-2 text-sm">
                    <span className="[overflow-wrap:anywhere]">Remove {p.name}?</span>
                    <button
                      type="button"
                      onClick={() => {
                        removeParticipant(p.id);
                        setConfirmRemove(null);
                      }}
                      className="min-h-11 px-3 border border-ink font-bold"
                    >
                      Yes, remove
                    </button>
                    <button type="button" onClick={() => setConfirmRemove(null)} className="min-h-11 px-3 underline underline-offset-4">
                      Keep
                    </button>
                  </div>
                )}
              </li>
            ))}
            {pending.length === 0 && participants.length > 0 && (
              <li className="py-6 text-center text-foreground/70 text-xs uppercase tracking-[0.2em]">
                All runners finished
              </li>
            )}
          </ul>
        </section>

        {/* Results */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeader
              eyebrow="02 · Results"
              title={`Finishers (${results.length})`}
            />
            <div className="flex flex-col items-end gap-1">
              <div className="flex gap-4">
                <button
                  onClick={shareResults}
                  disabled={results.length === 0}
                  className="min-h-11 text-[11px] tracking-[0.22em] uppercase text-foreground/75 hover:text-foreground/70 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  {shareStatus === "copied" ? "Link Copied ✓" : "Share Link"}
                </button>
                <button
                  onClick={exportCsv}
                  disabled={results.length === 0}
                  className="min-h-11 text-[11px] tracking-[0.22em] uppercase text-foreground/75 hover:text-foreground/70 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Export CSV
                </button>
              </div>
            </div>
          </div>


          <div className="mt-6 border border-foreground/10">
            <div className="grid grid-cols-[40px_56px_minmax(0,1fr)_auto] gap-2 px-4 py-2 bg-background text-[10px] tracking-[0.22em] uppercase text-foreground/70">
              <span>Pl</span>
              <span>Bib</span>
              <span>Name</span>
              <span className="pr-[calc(2.75rem+0.5rem)] text-right">Time</span>
            </div>
            <ul className="divide-y divide-foreground/10">
              {results.length === 0 && (
                <li className="py-10 text-center text-foreground/70 text-sm">
                  No finishers yet.
                </li>
              )}
              {results.map((p, i) => (
                <li
                  key={p.id}
                  className="grid grid-cols-[40px_56px_minmax(0,1fr)_auto] gap-2 items-center px-4 py-3"
                >
                  <span className="font-condensed text-lg text-foreground tabular-nums">
                    {i + 1}
                  </span>
                  <span className="text-foreground/75 tabular-nums text-sm">
                    {p.bib ?? "—"}
                  </span>
                  <span className="truncate">{p.name}</span>
                  <span className="text-right font-condensed tabular-nums text-sm flex items-center justify-end gap-2">
                    {formatDuration(p.finishMs)}
                    <button
                      onClick={() => undoFinish(p.id)}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center text-foreground/70 hover:text-foreground text-xs uppercase tracking-widest"
                      title="Undo finish"
                      aria-label={`Undo finish for ${p.name}`}
                    >
                      ↺
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-4 text-[11px] text-foreground/70 leading-relaxed">
            Local session only. Data lives in this browser tab. Export the CSV
            before closing.
          </p>
        </section>
      </div>
    </main>
  );
}

function SectionHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <div className="text-[10px] tracking-[0.28em] uppercase text-foreground/70">
        {eyebrow}
      </div>
      <h2
        className="font-condensed uppercase text-2xl mt-1"
        style={{ letterSpacing: "0.01em" }}
      >
        {title}
      </h2>
    </div>
  );
}
