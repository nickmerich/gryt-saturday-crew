import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteNav, SiteFooter } from "@/components/site/Chrome";
import { getOccurrence, nyNow, occurrenceFor, occurrenceDateLong, occurrenceTime, occurrenceCalendarUrl, upcomingOccurrences } from "@/lib/run-schedule";
import { calendarSaturdayState, type CalendarCellRunState } from "@/lib/calendar-cell";

const SAT = { day: 6, time: "7:00 AM", label: "Saturday Long Run", short: "SAT 7 AM" };

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DOW = ["S", "M", "T", "W", "T", "F", "S"];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

const escIcs = (s: string) =>
  s.replace(/[\\,;]/g, (c) => "\\" + c).replace(/\n/g, "\\n");

export function icsForMonth(year: number, month: number, loaderNow: string) {
  const stamp = loaderNow.replace(/[-:]/g, "").split(".")[0] + "Z";
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GRYT Run Club//Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE",
    "TZID:America/New_York",
    "BEGIN:STANDARD",
    "DTSTART:20071104T020000",
    "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU",
    "TZOFFSETFROM:-0400",
    "TZOFFSETTO:-0500",
    "TZNAME:EST",
    "END:STANDARD",
    "BEGIN:DAYLIGHT",
    "DTSTART:20070311T020000",
    "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU",
    "TZOFFSETFROM:-0500",
    "TZOFFSETTO:-0400",
    "TZNAME:EDT",
    "END:DAYLIGHT",
    "END:VTIMEZONE",
  ];
  const days = new Date(year, month + 1, 0).getDate();
  for (let d = 1; d <= days; d++) {
    const date = new Date(year, month, d);
    const occ = occurrenceFor(`${year}-${pad(month + 1)}-${pad(d)}`);
    const run = date.getDay() === SAT.day && occ.status !== "cancelled" && occ.status !== "draft" ? SAT : null;
    if (!run) continue;
    const ymd = `${year}${pad(month + 1)}${pad(d)}`;
    const start = occ.localStartTime.replace(":", "") + "00";
    const end = occ.localEndTime.replace(":", "") + "00";
    lines.push(
      "BEGIN:VEVENT",
      `UID:gryt-${ymd}-${start}@grytrunclub.com`,
      `DTSTAMP:${stamp}`,
      `DTSTART;TZID=America/New_York:${ymd}T${start}`,
      `DTEND;TZID=America/New_York:${ymd}T${end}`,
      `SUMMARY:${escIcs(`GRYT ${run.label}`)}`,
      `LOCATION:${escIcs("212 Valley Brook Rd, McMurray, PA 15317")}`,
      `DESCRIPTION:${escIcs("All paces. Nobody gets dropped. https://grytrunclub.com")}`,
      "URL:https://grytrunclub.com",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(lines.join("\r\n"));
}

export const Route = createFileRoute("/calendar")({
  loader: () => ({ now: new Date().toISOString() }),
  head: () => ({
    meta: [
      { title: "GRYT Run Club Calendar · Saturdays 7 AM, McMurray PA" },
      {
        name: "description",
        content:
          "Every GRYT Run Club run, month by month. Free Saturday 7 AM runs on the Montour/Peters Trail in McMurray, PA. All paces. Add the month to your calendar.",
      },
      {
        property: "og:title",
        content: "GRYT Run Club Calendar · Saturdays 7 AM, McMurray PA",
      },
      {
        property: "og:description",
        content:
          "The full monthly schedule for GRYT Run Club in Pittsburgh's South Hills. Free Saturday 7 AM runs on the Montour/Peters Trail in McMurray.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://grytrunclub.com/calendar" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://grytrunclub.com/calendar" }],
  }),
  component: CalendarPage,
});

function CalendarPage() {
  const initial = Route.useLoaderData();
  const [now, setNow] = useState(initial.now);
  useEffect(() => {
    const refresh = () => setNow(new Date().toISOString());
    refresh();
    const timer = window.setInterval(refresh, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const instant = new Date(now);
  const today = nyNow(instant);
  const upcoming = upcomingOccurrences(8, instant);
  const nextRun = getOccurrence(instant);
  const [cursor, setCursor] = useState({
    y: today.getFullYear(),
    m: today.getMonth(),
  });

  const cells = useMemo(() => {
    const first = new Date(cursor.y, cursor.m, 1).getDay();
    const days = new Date(cursor.y, cursor.m + 1, 0).getDate();
    const out: ({ d: number; run: CalendarCellRunState | null; isToday: boolean } | null)[] = [];
    for (let i = 0; i < first; i++) out.push(null);
    for (let d = 1; d <= days; d++) {
      const dow = new Date(cursor.y, cursor.m, d).getDay();
      const localDate = `${cursor.y}-${pad(cursor.m + 1)}-${pad(d)}`;
      out.push({
        d,
        run: dow === SAT.day ? calendarSaturdayState(localDate, instant) : null,
        isToday:
          d === today.getDate() &&
          cursor.m === today.getMonth() &&
          cursor.y === today.getFullYear(),
      });
    }
    return out;
  }, [cursor, today, now]);

  function shift(delta: number) {
    setCursor((c) => {
      const d = new Date(c.y, c.m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });
  }

  return (
    <>
      <SiteNav />
      <main id="main-content">
      <section className="bg-background text-foreground">
        <div className="mx-auto max-w-5xl px-5 sm:px-8 py-16 sm:py-24">
          <div className="eyebrow text-foreground mb-4">EVERY WEEK · ALL PACES · FREE</div>
          <h1
            className="text-5xl sm:text-6xl lg:text-7xl uppercase leading-[0.92] tracking-tight"
            style={{ fontFamily: "var(--font-display-condensed)" }}
          >
            GRYT Run Club Calendar
          </h1>
          <p className="mt-5 max-w-xl text-foreground/70 leading-relaxed">
            GRYT Run Club is a free weekly group run in McMurray, PA. One run a week, same spot: every
            Saturday at 7 AM on the Montour/Peters Trail, about 4 miles out and back, all paces. No
            membership required. First-timers{" "}
            <Link to="/" hash="join" className="text-foreground underline underline-offset-4">
              RSVP
            </Link>{" "}
            and sign a short waiver. Show up once and you're one of us.
          </p>

          <div className="mt-8">
            <div className="border border-blue/50 p-5">
              <div className="eyebrow text-foreground mb-2">{SAT.short}</div>
              <div
                className="text-2xl uppercase"
                style={{ fontFamily: "var(--font-display-condensed)" }}
              >
                {SAT.label}
              </div>
              <p className="mt-2 text-sm text-foreground/75">
                212 Valley Brook Rd, McMurray · Montour / Peters Trail · coffee in the lot after.
              </p>
            </div>
          </div>

          <section className="mt-12" aria-labelledby="upcoming-runs">
            <div className="border-b border-foreground/15 pb-5">
              <p className="eyebrow mb-2">PLAN YOUR SATURDAY</p>
              <h2 id="upcoming-runs" className="display-condensed text-4xl uppercase">Upcoming Saturday runs</h2>
              <p className="mt-3 text-foreground/75">All times are Eastern. The RSVP form accepts the next Saturday run only. Later dates are here for planning; their RSVP opens when they become the next run.</p>
            </div>
            <ul className="divide-y divide-foreground/15">
              {upcoming.map((run) => {
                const cancelled = run.status === "cancelled" || run.status === "draft";
                const open = !cancelled && run.id === nextRun.id;
                return (
                  <li key={run.id} className="py-6 sm:py-8">
                    <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                      <div className="min-w-0">
                        <p className="eyebrow mb-2">{cancelled ? "NO RUN" : open ? "NEXT RUN" : "UPCOMING"}</p>
                        <h3 className="display-condensed text-3xl uppercase"><time dateTime={run.startUtc}>{occurrenceDateLong(run)}, {new Date(run.startUtc).toLocaleDateString("en-US", { year: "numeric", timeZone: run.timeZone })}</time></h3>
                        <p className="mt-2 font-semibold">{occurrenceTime(run)} Eastern · Free · All paces</p>
                        <p className="mt-1 text-foreground/75">{run.location.address}</p>
                        {run.note && <p className="mt-2 text-foreground/75">{run.note}</p>}
                        {!cancelled && !open && <p className="mt-2 text-sm text-foreground/75">RSVP opens closer to this date.</p>}
                      </div>
                      {!cancelled && <div className="flex flex-col gap-2 sm:min-w-48">
                        {open && <Link to="/" hash="join" className="inline-flex min-h-12 items-center justify-center bg-blue px-5 text-sm font-bold uppercase tracking-wider text-ink focus-visible:outline-2 focus-visible:outline-offset-4">RSVP for Saturday</Link>}
                        <a href={occurrenceCalendarUrl(run)} target="_blank" rel="noopener noreferrer" aria-label={`Add ${occurrenceDateLong(run)} to calendar`} className="inline-flex min-h-12 items-center justify-center border border-foreground/25 px-5 text-sm font-semibold hover:bg-blue focus-visible:outline-2 focus-visible:outline-offset-4">Add to calendar</a>
                      </div>}
                    </div>
                  </li>
                );
              })}
            </ul>
            <a href={nextRun.location.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center font-semibold underline underline-offset-4">Directions to the meeting spot</a>
          </section>

          <div className="mt-12 flex items-center justify-between gap-4 border-b border-foreground/15 pb-4">
            <button
              onClick={() => shift(-1)}
              className="eyebrow border border-foreground/25 px-3 sm:px-4 min-h-12 py-2 hover:bg-blue hover:text-ink hover:border-blue transition-colors"
            >
              Prev
            </button>
            <div
              className="text-xl sm:text-4xl uppercase"
              style={{ fontFamily: "var(--font-display-condensed)" }}
            >
              {MONTHS[cursor.m]} {cursor.y}
            </div>
            <button
              onClick={() => shift(1)}
              className="eyebrow border border-foreground/25 px-3 sm:px-4 min-h-12 py-2 hover:bg-blue hover:text-ink hover:border-blue transition-colors"
            >
              Next
            </button>
          </div>

          <div className="mt-6 grid grid-cols-7 gap-px bg-foreground/15 border border-foreground/15">
            {DOW.map((d, i) => (
              <div
                key={i}
                className="bg-background py-2 text-center eyebrow text-foreground/70"
              >
                {d}
              </div>
            ))}
            {cells.map((cell, i) => (
              <div
                key={i}
                className={`bg-background min-h-[86px] sm:min-h-[104px] p-1 sm:p-2`}
              >
                {cell && (
                  <>
                    <div
                      className={`text-sm ${
                        cell.isToday
                          ? "inline-flex h-6 w-6 items-center justify-center bg-blue text-ink font-bold"
                          : "text-muted-foreground"
                      }`}
                    >
                      {cell.d}
                    </div>
                    {cell.run && (
                      <div
                        className={`mt-2 px-0.5 sm:px-1.5 py-1 text-[10px] sm:text-[11px] uppercase tracking-[0.08em] leading-tight ${
                          cell.run.kind === "upcoming"
                            ? "bg-blue text-ink font-bold"
                            : "border border-foreground/30 text-foreground/70"
                        }`}
                        style={{ fontFamily: "var(--font-body)" }}
                      >
                        {cell.run.kind !== "cancelled" && cell.run.time}
                        <span
                          className={
                            cell.run.kind === "cancelled"
                              ? "block font-semibold"
                              : cell.run.kind === "upcoming"
                                ? "block opacity-80"
                                : "block"
                          }
                        >
                          {cell.run.label}
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href={icsForMonth(cursor.y, cursor.m, initial.now)}
              download={`gryt-${cursor.y}-${pad(cursor.m + 1)}.ics`}
              className="bg-blue text-ink px-5 py-3 text-xs font-bold uppercase tracking-[0.1em] hover:bg-foreground hover:text-background transition-colors"
              style={{ fontFamily: "var(--font-body)" }}
            >
              Add {MONTHS[cursor.m]} to your calendar
            </a>
            <Link
              to="/faq"
              className="border border-foreground/30 px-5 py-3 text-xs font-bold uppercase tracking-[0.1em] hover:bg-foreground hover:text-background transition-colors"
              style={{ fontFamily: "var(--font-body)" }}
            >
              First time? Read this
            </Link>
          </div>
        </div>
      </section>
      </main>
      <SiteFooter />
    </>
  );
}
