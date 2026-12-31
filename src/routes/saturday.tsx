import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Calendar, Clock, Coffee, ExternalLink, MapPin, Navigation, Route as RouteIcon } from "lucide-react";
import { SiteFooter, SiteNav } from "@/components/site/Chrome";
import { SaturdayWeather } from "@/components/site/SaturdayWeather";
import { ROUTE_URL } from "@/components/site/MontourRouteMap";
import {
  getOccurrence,
  occurrenceCalendarUrl,
  occurrenceDateLong,
  occurrenceTime,
  upcomingOccurrences,
  type RunOccurrence,
} from "@/lib/run-schedule";
import { MEET_ADDRESS, MEET_MAPS_URL, PARKING_NOTE } from "@/lib/montour-route";
import coffeePhoto from "@/assets/photos/run-club-6.jpg.asset.json";
import crewTrail800 from "@/assets/img/crew-trail-800.webp";
import crewTrail from "@/assets/img/crew-trail.webp";

const PAGE_URL = "https://gryt-run-club.lovable.app/saturday";
const PAGE_TITLE = "This Saturday · GRYT Run Club (7 AM, McMurray PA)";
const PAGE_DESCRIPTION =
  "This Saturday's GRYT Run Club plan: 7 AM at 212 Valley Brook Road in McMurray, 4 miles out and back on the Montour/Peters Trail, live 7 AM weather, and coffee in the lot after.";

function icsForOccurrence(occ: RunOccurrence): string {
  const ymd = occ.localDate.replace(/-/g, "");
  const dtStart = `${ymd}T${occ.localStartTime.replace(":", "")}00`;
  const dtEnd = `${ymd}T${occ.localEndTime.replace(":", "")}00`;
  const esc = (s: string) => s.replace(/[\\,;]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GRYT Run Club//EN",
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
    "BEGIN:VEVENT",
    `UID:${occ.id}@grytrunclub.com`,
    `DTSTAMP:${ymd}T070000Z`,
    `DTSTART;TZID=America/New_York:${dtStart}`,
    `DTEND;TZID=America/New_York:${dtEnd}`,
    `SUMMARY:${esc(`GRYT Run #${occ.runNumber} · Saturday Morning`)}`,
    `LOCATION:${esc(occ.location.address)}`,
    `DESCRIPTION:${esc("All paces. Walk, jog or run. 7 AM sharp. Coffee in the lot after. https://grytrunclub.com/saturday")}`,
    "URL:https://grytrunclub.com/saturday",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(lines.join("\r\n"));
}

export const Route = createFileRoute("/saturday")({
  loader: () => ({ now: new Date().toISOString() }),
  head: () => ({
    meta: [
      { title: PAGE_TITLE },
      { name: "description", content: PAGE_DESCRIPTION },
      { property: "og:title", content: PAGE_TITLE },
      { property: "og:description", content: PAGE_DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: PAGE_URL },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: PAGE_URL }],
  }),
  component: SaturdayPage,
});

function SaturdayPage() {
  const { now: initialNow } = Route.useLoaderData();
  const [now, setNow] = useState(() => new Date(initialNow));
  useEffect(() => {
    setNow(new Date());
  }, []);

  const occ = getOccurrence(now);
  const firstUpcoming = upcomingOccurrences(1, now)[0];
  const cancelledThisWeek = firstUpcoming?.status === "cancelled" ? firstUpcoming : null;
  const dateLong = occurrenceDateLong(occ);
  const startTime = occurrenceTime(occ);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav />
      <main>
        <section className="border-b border-foreground/15 px-5 py-12 sm:px-12 md:py-16 lg:px-24">
          <div className="mx-auto grid max-w-[1180px] items-center gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12">
            <div className="min-w-0">
            <div className="eyebrow text-foreground/70 mb-3">
              GRYT Run #{occ.runNumber}, {dateLong}
            </div>
            <h1 className="display-condensed text-[clamp(48px,12vw,96px)] leading-[0.94]">
              {cancelledThisWeek
                ? `NEXT RUN. ${dateLong.replace(/^[A-Za-z]+,\s*/, "").toUpperCase()}, 7 AM.`
                : "THIS SATURDAY. 7 AM."}
            </h1>
            <p className="mt-4 max-w-[56ch] text-[17px] leading-[1.6] text-foreground/80">
              Same lot. Walk, jog, or run. About 4 miles out and back on the Montour/Peters Trail,
              then coffee in the lot after. Free, no pace requirement, nobody left behind.
            </p>
            <p className="mt-3 flex items-start gap-2 text-[17px] font-semibold leading-[1.5] text-foreground">
              <MapPin size={18} strokeWidth={2.25} aria-hidden="true" className="mt-[3px] shrink-0" />
              <span className="min-w-0">{MEET_ADDRESS}</span>
            </p>

            {cancelledThisWeek ? (
              <div className="mt-6 max-w-[640px] border-2 border-blue bg-blue/10 px-5 py-4 text-[15px] leading-[1.55]">
                <div className="eyebrow text-foreground mb-1">Schedule update</div>
                <p>
                  {cancelledThisWeek.note ?? "This Saturday's run is off."} Next run is{" "}
                  <strong>{dateLong} at {startTime}</strong>.
                </p>
              </div>
            ) : null}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="/#join"
                className="btn-primary min-h-12"
              >
                RSVP for Saturday
              </a>
              <a
                href={occurrenceCalendarUrl(occ)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost min-h-12"
              >
                <Calendar size={15} strokeWidth={2.25} />
                Google Calendar
              </a>
              <a
                href={icsForOccurrence(occ)}
                download={`gryt-run-${occ.localDate}.ics`}
                className="inline-flex min-h-12 items-center px-3 py-3 text-[14px] font-semibold text-foreground underline underline-offset-4 hover:text-foreground/70"
              >
                Apple / Outlook (.ics)
              </a>
            </div>
            </div>
            <img
              src={crewTrail800}
              srcSet={`${crewTrail800} 800w, ${crewTrail} 1594w`}
              sizes="(min-width: 1024px) 480px, 100vw"
              width={1594}
              height={762}
              alt="GRYT runners together on the trail"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </section>

        <section aria-labelledby="run-details-heading" className="px-5 py-12 sm:px-12 md:py-16 lg:px-24">
          <div className="mx-auto max-w-[1180px]">
            <h2 id="run-details-heading" className="display-condensed text-[clamp(36px,8vw,64px)] leading-[0.95]">
              Run details
            </h2>
            <div className="mt-7 grid border-t-2 border-foreground md:grid-cols-3">
              <div className="min-w-0 border-b border-foreground/20 py-6 md:border-b-0 md:border-l md:px-7 md:py-7 md:first:border-l-0 md:first:pl-0">
                <div className="flex items-center gap-2 text-foreground/70">
                  <Clock size={16} strokeWidth={2.25} />
                  <span className="eyebrow">When</span>
                </div>
                <div className="display-condensed mt-3 text-[28px] leading-[1.05]">
                  {dateLong}
                </div>
                <p className="mt-2 text-[15px] leading-[1.6] text-foreground/80">
                  Meet at 6:50 AM. We roll at {startTime} sharp. First time? Come 10 minutes early
                  and say hi by the trail sign.
                </p>
              </div>

              <div className="min-w-0 border-b border-foreground/20 py-6 md:border-b-0 md:border-l md:px-7 md:py-7 md:first:border-l-0 md:first:pl-0">
                <div className="flex items-center gap-2 text-foreground/70">
                  <MapPin size={16} strokeWidth={2.25} />
                  <span className="eyebrow">Where</span>
                </div>
                <div className="display-condensed mt-3 text-[28px] leading-[1.05]">
                  212 Valley Brook Rd
                </div>
                <p className="mt-2 text-[15px] leading-[1.6] text-foreground/80">
                  McMurray, PA 15317. {PARKING_NOTE}
                </p>
                <a
                  href={MEET_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-11 items-center gap-2 text-[14px] font-bold text-foreground underline underline-offset-4 hover:text-foreground/70"
                >
                  <Navigation size={14} strokeWidth={2.25} />
                  Get directions
                </a>
              </div>

              <div className="min-w-0 border-b border-foreground/20 py-6 md:border-b-0 md:border-l md:px-7 md:py-7 md:first:border-l-0 md:first:pl-0">
                <div className="flex items-center gap-2 text-foreground/70">
                  <RouteIcon size={16} strokeWidth={2.25} />
                  <span className="eyebrow">Route &amp; paces</span>
                </div>
                <div className="display-condensed mt-3 text-[28px] leading-[1.05]">
                  Montour / Peters Trail
                </div>
                <p className="mt-2 text-[15px] leading-[1.6] text-foreground/80">
                  About 4 miles, flat and paved, out and back. Turn around whenever you want.
                  Walkers, joggers, and faster runners all start and finish at the same lot.
                </p>
                <a
                  href={ROUTE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-11 items-center gap-2 text-[14px] font-bold text-foreground underline underline-offset-4 hover:text-foreground/70"
                >
                  <ExternalLink size={14} strokeWidth={2.25} />
                  Open route on Strava
                </a>
              </div>
            </div>
          </div>
        </section>

        <SaturdayWeather />

        <section
          id="after"
          aria-labelledby="post-run-heading"
          className="border-t border-foreground/15 bg-background px-5 py-14 sm:px-12 md:py-20 lg:px-24"
        >
          <div className="mx-auto grid max-w-[1180px] items-center gap-8 lg:grid-cols-2 lg:gap-14">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-foreground/70 mb-3">
                <Coffee size={16} strokeWidth={2.25} />
                <span className="eyebrow">Post-run social</span>
              </div>
              <h2 id="post-run-heading" className="display-condensed text-[clamp(38px,9vw,68px)] leading-[0.94]">
                COFFEE IN THE LOT AFTER.
              </h2>
              <p className="mt-4 text-[16px] leading-[1.65] text-foreground/80">
                Most people finish around 7:45 to 8:15 AM and stick around right at the{" "}
                {MEET_ADDRESS} lot. We bring coffee, water, and sometimes fruit.
              </p>
              <p className="mt-3 text-[16px] leading-[1.65] text-foreground/80">
                Stay for 10 minutes or stay for an hour. No agenda, no pitch. Bring a dry layer for
                the car if it is cold out, grab a cup, and meet the people you just ran with.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
                <a
                  href="/#join"
                  className="btn-primary min-h-12"
                >
                  RSVP for Saturday
                </a>
                <Link
                  to="/resources/playbooks/saturday-runs-what-to-expect"
                  className="inline-flex min-h-11 items-center text-[14px] font-bold text-foreground underline underline-offset-4 hover:text-foreground/70"
                >
                  First Saturday guide
                </Link>
              </div>
            </div>
            <div className="min-w-0">
              <img
                src={coffeePhoto.url}
                alt="GRYT runners hanging out with coffee in the parking lot after a Saturday run"
                loading="lazy"
                decoding="async"
                className="block w-full aspect-[4/3] object-cover border border-foreground/15"
              />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}