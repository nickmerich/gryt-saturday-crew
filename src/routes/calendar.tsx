import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteNav, SiteFooter } from "@/components/site/Chrome";
import { getOccurrence, nyNow, occurrenceFor, occurrenceDateLong, occurrenceTime, occurrenceCalendarUrl, upcomingOccurrences } from "@/lib/run-schedule";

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

function icsForMonth(year: number, month: number) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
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
    const out: ({ d: number; run: typeof SAT | null; isToday: boolean } | null)[] = [];
    for (let i = 0; i < first; i++) out.push(null);
    for (let d = 1; d <= days; d++) {
      const dow = new Date(cursor.y, cursor.m, d).getDay();
      out.push({
        d,
        run: dow === SAT.day && !["cancelled", "draft"].includes(occurrenceFor(`${cursor.y}-${pad(cursor.m + 1)}-${pad(d)}`, instant).status) ? SAT : null,
        isToday:
          d === today.getDate() &&
          cursor.m === today.getMonth() &&
          cursor.y === today.getFullYear(),
      });
    }
    return out;
  }, [cursor, today]);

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

          <section className="calendar-intro mt-8 max-w-2xl">
            <h2
              className="text-2xl sm:text-3xl uppercase mb-3"
              style={{ fontFamily: "var(--font-display-condensed)" }}
            >
              Upcoming South Hills Run Events
            </h2>
            <p className="text-paper/70 leading-relaxed">
              Browse all scheduled group runs, races, and community meetups for South Hills Run Club. Every Saturday morning GRYT gathers at 212 Valley Brook Rd in McMurray, PA for a long run on the Montour Trail and Peters Township trail system. All paces are welcome — nobody gets dropped, nobody runs alone. Events are updated weekly, so check back often or{" "}
              <Link to="/faq" className="text-blue underline underline-offset-4 hover:text-paper transition-colors">
                read the FAQ
              </Link>{" "}
              to learn what to expect at your first run.
            </p>
          </section>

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
              <p className="mt-2 text-sm text-paper/65">
                Distance varies by the group — typically 6–14 miles depending on who shows up and what everyone is training for. Bring water, wear layers in cooler months, and plan for a post-run chat in the parking lot. It's the best part.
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
              ← Prev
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
              Next →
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
                className={`bg-background min-h-[86px] sm:min-h-[104px] p-1 sm:p-2 ${
                  cell?.run ? "" : "opacity-70"
                }`}
              >
                {cell && (
                  <>
                    <div
                      className={`text-sm ${
                        cell.isToday
                          ? "inline-flex h-6 w-6 items-center justify-center bg-blue text-ink font-bold"
                          : "text-foreground/70"
                      }`}
                    >
                      {cell.d}
                    </div>
                    {cell.run && (
                      <div
                        className={`mt-2 px-0.5 sm:px-1.5 py-1 text-[10px] sm:text-[11px] uppercase tracking-[0.08em] leading-tight ${
                          cell.run === SAT
                            ? "bg-blue text-ink font-bold"
                            : "border border-foreground/35 text-foreground/85"
                        }`}
                        style={{ fontFamily: "var(--font-body)" }}
                      >
                        {cell.run.time}
                        <span className="block opacity-80">Long run</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href={icsForMonth(cursor.y, cursor.m)}
              download={`gryt-${cursor.y}-${pad(cursor.m + 1)}.ics`}
              className="bg-blue text-ink px-5 py-3 text-xs font-bold uppercase tracking-[0.1em] hover:bg-foreground hover:text-background transition-colors"
              style={{ fontFamily: "var(--font-body)" }}
            >
              Add {MONTHS[cursor.m]} to your calendar
            </a>
            <Link
              to="/faq"
              className="border border-foreground/30 px-5 py-3 text-xs font-bold uppercase tracking-[0.1em] hover:bg-foreground hover:text-background hover:text-ink transition-colors"
              style={{ fontFamily: "var(--font-body)" }}
            >
              First time? Read this
            </Link>
          </div>

          <section className="mt-16 max-w-2xl">
            <h2
              className="text-2xl sm:text-3xl uppercase mb-6"
              style={{ fontFamily: "var(--font-display-condensed)" }}
            >
              Run Day FAQ
            </h2>
            <div className="space-y-6 text-paper/70 leading-relaxed">
              <div>
                <h3 className="text-paper font-bold uppercase tracking-wide text-sm mb-1">Do I need to register?</h3>
                <p>No registration, no fees, no forms. Just show up at 212 Valley Brook Rd, McMurray, PA 15317 by 7:00 AM on Saturday. Introductions happen in the parking lot before the group heads out.</p>
              </div>
              <div>
                <h3 className="text-paper font-bold uppercase tracking-wide text-sm mb-1">What pace is this run?</h3>
                <p>All paces are welcome. The group naturally spreads out over the first mile and nobody gets left behind. Whether you're training for your first 5K or your tenth marathon, you'll find people running your speed.</p>
              </div>
              <div>
                <h3 className="text-paper font-bold uppercase tracking-wide text-sm mb-1">What should I bring?</h3>
                <p>Water or a hydration vest for longer distances, weather-appropriate layers, and a good attitude. There are no aid stations on the trail, so carry what you need. In summer, sunscreen and extra water are a must. In winter, dress in moisture-wicking base layers and plan for wind on exposed trail sections.</p>
              </div>
              <div>
                <h3 className="text-paper font-bold uppercase tracking-wide text-sm mb-1">How far do we run?</h3>
                <p>Distance varies week to week based on who shows up and what people are training for — typically anywhere from 6 to 14 miles. If you have a target distance, mention it at the start and you'll find a group that matches. The Montour Trail out-and-back format makes it easy to turn around at any point.</p>
              </div>
              <div>
                <h3 className="text-paper font-bold uppercase tracking-wide text-sm mb-1">Is the run cancelled in bad weather?</h3>
                <p>GRYT runs in rain, cold, and most conditions short of dangerous ice or lightning. Check the club's social channels if you're unsure — cancellations are rare but announced there first. When in doubt, show up; someone will likely be there.</p>
              </div>
              <div>
                <h3 className="text-paper font-bold uppercase tracking-wide text-sm mb-1">What happens after the run?</h3>
                <p>Coffee in the parking lot. It's informal and optional, but it's where the community actually happens. Runners swap training tips, talk races, and generally decompress after the effort. Stick around if you can.</p>
              </div>
            </div>
          </section>

          <section className="mt-16 border border-blue/40 p-6 sm:p-8 max-w-2xl">
            <h2
              className="text-2xl sm:text-3xl uppercase mb-3"
              style={{ fontFamily: "var(--font-display-condensed)" }}
            >
              Join the Club
            </h2>
            <p className="text-paper/70 leading-relaxed mb-4">
              GRYT Run Club is free, open, and community-run. There are no dues, no tryouts, and no pace requirements. If you're in the South Hills of Pittsburgh and want a consistent group to run with, this is it. We show up every Saturday regardless of weather, season, or how hard the week was.
            </p>
            <p className="text-paper/70 leading-relaxed mb-6">
              Have an event, race, or group run you'd like to add to the community calendar? Reach out — we're happy to spread the word about local running events across the South Hills, Peters Township, and greater Pittsburgh area.
            </p>
            <Link
              to="/faq"
              className="inline-block bg-blue text-ink px-5 py-3 text-xs font-bold uppercase tracking-[0.1em] hover:bg-paper transition-colors"
              style={{ fontFamily: "var(--font-body)" }}
            >
              Learn more about GRYT
            </Link>
          </section>
        </div>
      </section>
      </main>
      <SiteFooter />
    </>
  );
}
