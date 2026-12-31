import { GrytBear } from "@/components/site/BrandMarks";
import { isRsvpEmail, RSVP_PACES, type RsvpPace } from "@/lib/rsvp-pace";
import latestRunPhoto from "@/assets/photos/gryt-saturday-run-november-2026.jpg.asset.json";
import heroPhoto640 from "@/assets/img/gryt-saturday-run-november-2026-640.webp";
import heroPhoto768 from "@/assets/img/gryt-saturday-run-november-2026-768.webp";
import heroPhoto1100 from "@/assets/img/gryt-saturday-run-november-2026-1100.webp";
import heroPhoto1536 from "@/assets/img/gryt-saturday-run-november-2026.webp";
import heroAvif640 from "@/assets/photos/gryt-home-hero-640.avif.asset.json";
import heroAvif800 from "@/assets/photos/gryt-home-hero-800.avif.asset.json";
import heroAvif1100 from "@/assets/photos/gryt-home-hero-1100.avif.asset.json";
import heroAvif1536 from "@/assets/photos/gryt-home-hero-1536.avif.asset.json";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SITE_TITLE, SITE_DESCRIPTION } from "./__root";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { signWaiver } from "@/lib/waiver.functions";
import {
  ACTIVE_WAIVER,
  ACTIVE_WAIVER_SEASON,
  activeStoredWaiverReceipt,
  seasonOfSignature,
  waiverSeasonInfo,
  type StoredWaiverReceipt,
} from "@/lib/waiver-season";
import { clearSignupSession, loadSignupSession } from "@/lib/signup-session.functions";
import { SaturdayWeather } from "@/components/site/SaturdayWeather";
import { ROUTE_URL } from "@/components/site/MontourRouteMap";
import { RunnerReviews } from "@/components/site/RunnerReviews";
import { FeaturedEvent } from "@/components/site/FeaturedEvent";
import { Button } from "@/components/ui/button";

import { OFFICIAL_SAME_AS } from "@/lib/official-profiles";
// Kept on purpose: the Google reviews block that used this module was removed
// as dead code. Importing it still keeps its server function in the build, so
// this cleanup does not change any server endpoint.
import "@/lib/google-reviews.functions";
import { useHeroVariant } from "@/lib/ab-hero";
import { track } from "@/lib/analytics";
import {
  
  nextSaturdayLabel,
  nextSaturdayLabelLong,
  nextSaturdayIcsDataUrl,
  nextSaturdayIcsFilename,
  getOccurrence,
  upcomingOccurrences,


} from "@/lib/run-schedule";
import photo1 from "@/assets/photos/run-club-1.jpg.asset.json";
import photo2 from "@/assets/photos/run-club-2.jpg.asset.json";
import photo3 from "@/assets/photos/run-club-3.jpg.asset.json";
import photo6 from "@/assets/photos/run-club-6.jpg.asset.json";
import photoBridge from "@/assets/photos/run-club-bridge.jpg.asset.json";
import photo7 from "@/assets/photos/run-club-7.jpg.asset.json";
import photo8 from "@/assets/photos/run-club-8.jpg.asset.json";
import { BringAFriend } from "@/components/site/BringAFriend";
import { PittsburghCapFeature } from "@/components/shop/PittsburghCapFeature";
import { FirstSaturday, Reveal, StickyRsvpBar, useScrollReveal } from "@/components/site/HomeSections";
import { SiteNav, SiteFooter } from "@/components/site/Chrome";

// Crew photo from the latest Saturday run. The upload is a 1 MB JPEG, so the page
// serves resized WebP copies and keeps the original for social previews.
const heroImg = heroPhoto1536;
const HERO_SRCSET = `${heroPhoto640} 640w, ${heroPhoto768} 768w, ${heroPhoto1100} 1100w, ${heroPhoto1536} 1536w`;
const HERO_AVIF_SRCSET = `${heroAvif640.url} 640w, ${heroAvif800.url} 800w, ${heroAvif1100.url} 1100w, ${heroAvif1536.url} 1536w`;
// The full-bleed photo spans the viewport at every breakpoint.
const HERO_SIZES = "100vw";
const FAQ_ITEMS: { q: string; a: string }[] = [
  { q: "Where do I park?", a: "Park near 212 Valley Brook Road in the South Hills and follow the group toward the Montour Peters Trail." },
  { q: "Are there bathrooms?", a: "Check the meeting-point details before you come, since restroom access can depend on what is open at that hour." },
  { q: "Do I need to be fast?", a: "No. We have walkers, joggers, comeback runners, and people training for races. If you can move for 30 minutes, you can come." },
  { q: "Can I come alone?", a: "Yes. Most people come alone the first time. Arrive 10 minutes early and introduce yourself. You will know people before the run is over." },
  { q: "What if I cannot run four miles?", a: "No problem. The route is out and back, so you can turn around whenever you want. Walk, jog, run, or mix all three." },
  { q: "Do I need Strava?", a: "No. Strava is helpful for RSVPs and weekly event details, but you can show up without it." },
  { q: "What is the Group Message for?", a: "The Strava Group Message is the group chat. That is where we post updates, answer questions, and keep the community moving between runs." },
  { q: "What happens if it rains?", a: "We still run in normal rain, cold, and imperfect weather. If conditions are unsafe, like ice or lightning, we update the group chat." },
  { q: "Can I bring a friend?", a: "Yes. Bring someone who needs this." },
  { q: "Can I bring a stroller or dog?", a: "Yes. The trail is flat, wide, and friendly for both." },
  { q: "Is this free?", a: "Yes. GRYT is free." },
  { q: "Is GRYT close to Peters Township?", a: "Yes. 212 Valley Brook Road in McMurray is in Peters Township, Washington County, next to Upper St. Clair and Bethel Park. If you run for fun and want something close to home, Saturday at 7 AM is it. Free, all paces, walkers welcome, no-drop." },
  { q: "What is the after like?", a: "We hang in the parking lot after the run with coffee, water, and sometimes fruit. Stay for 10 minutes or stay for an hour. Either way, you are invited." },
];

const SITE_URL = "https://grytrunclub.com";
const SHARE_IMG = latestRunPhoto.url;
const ABS_HERO_IMG = SHARE_IMG.startsWith("http") ? SHARE_IMG : `${SITE_URL}${SHARE_IMG}`;

// Computed per request: server clocks can read zero at startup, which froze
// these at Jan 1970 on the live site.
const canonicalOccurrence = () => getOccurrence();
// This calendar Saturday, when the club has called it off (organizer exception).
const skippedThisWeek = () => {
  const soon = upcomingOccurrences(1);
  const first = soon[0];
  return first && first.status === "cancelled" ? first : null;
};



export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: SITE_TITLE },
      { name: "description", content: SITE_DESCRIPTION },
      { property: "og:title", content: SITE_TITLE },
      { property: "og:description", content: SITE_DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "GRYT Run Club" },
      { property: "og:url", content: SITE_URL },
      { property: "og:image", content: ABS_HERO_IMG },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: SITE_TITLE },
      { name: "twitter:description", content: SITE_DESCRIPTION },

      { name: "twitter:image", content: ABS_HERO_IMG },
    ],
    links: [
      { rel: "canonical", href: SITE_URL },
      { rel: "preload", as: "image", type: "image/avif", href: heroAvif1536.url, imageSrcSet: HERO_AVIF_SRCSET, imageSizes: HERO_SIZES, fetchPriority: "high" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": ["SportsActivityLocation", "LocalBusiness"],
          "@id": "https://grytrunclub.com/#location",
          name: "GRYT Run Club",
          description:
            "GRYT is a free Pittsburgh running group and South Hills run club for former athletes, busy parents, and comeback runners. Saturdays at 7 AM on the Montour / Peters Trail in McMurray.",
          url: SITE_URL,
          image: ABS_HERO_IMG,
          logo: `${SITE_URL}/icon-512.png`,
          telephone: "",
          sport: "Running",
          priceRange: "Free",
          address: {
            "@type": "PostalAddress",
            streetAddress: "212 Valley Brook Road",
            addressLocality: "McMurray",
            addressRegion: "PA",
            addressCountry: "US",
          },
          openingHoursSpecification: [
            {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: "Saturday",
              opens: "07:00",
              closes: "08:30",
            },
          ],
          sameAs: [...OFFICIAL_SAME_AS],
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Event",
          name: "GRYT Saturday Run",
          description:
            "Free Saturday morning group run on the Montour / Peters Trail. Walk, jog, or run. No pace requirement, no one gets dropped.",
          eventSchedule: {
            "@type": "Schedule",
            repeatFrequency: "P1W",
            byDay: "https://schema.org/Saturday",
            startTime: "07:00",
            endTime: "08:30",
            scheduleTimezone: "America/New_York",
          },
          startDate: canonicalOccurrence().startUtc,
          endDate: canonicalOccurrence().endUtc,

          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          eventStatus: "https://schema.org/EventScheduled",
          url: SITE_URL,
          image: ABS_HERO_IMG,
          isAccessibleForFree: true,
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: SITE_URL,
          },
          organizer: {
            "@type": "SportsOrganization",
            "@id": "https://grytrunclub.com/#organization",
            name: "GRYT Run Club",
            url: SITE_URL,
            sameAs: [...OFFICIAL_SAME_AS],
          },
          location: {
            "@type": "Place",
            name: "Montour / Peters Trail trailhead",
            address: {
              "@type": "PostalAddress",
              streetAddress: "212 Valley Brook Road",
              addressLocality: "McMurray",
              addressRegion: "PA",
              addressCountry: "US",
            },
          },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ_ITEMS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }),
      },
    ],
  }),
  component: Landing,
});

const STRAVA_CLUB = "https://www.strava.com/clubs/1708552";

// Recurring Google Calendar links (America/New_York).
export const SAT_CAL_URL =
  "https://www.google.com/calendar/render?action=TEMPLATE" +
  "&text=" + encodeURIComponent("GRYT Run · Saturday Morning") +
  "&dates=20260103T070000/20260103T080000" +
  "&recur=" + encodeURIComponent("RRULE:FREQ=WEEKLY;BYDAY=SA") +
  "&ctz=America/New_York" +
  "&location=" + encodeURIComponent("212 Valley Brook Rd, McMurray, PA 15317") +
  "&details=" + encodeURIComponent("All paces. All parents. 7 AM sharp. Coffee in the lot after. Strava: " + STRAVA_CLUB);


/** Next run, read from the run schedule. Never a hardcoded date. */
function nextRunLine(): string {
  const start = new Date(canonicalOccurrence().startUtc);
  const date = start.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", timeZone: "America/New_York" });
  const time = start.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/New_York" });
  return `${date}, ${time}`;
}

type RsvpDay = "sat";

const DAY_LABEL: Record<RsvpDay, string> = { sat: "Saturday · GRYT Run" };
const DAY_CAL: Record<RsvpDay, string> = { sat: SAT_CAL_URL };
const dayEventLabel = (_d: RsvpDay) => nextSaturdayLabel();

const STRAVA_EVENT =
  "https://www.strava.com/clubs/1708552/group_events/3480014931408029926";
const STRAVA_EVENT_URL: Record<RsvpDay, string> = {
  sat: STRAVA_EVENT,
};

function Hero() {
  return (
    <section id="top" className="on-dark relative isolate flex min-h-[calc(100svh-68px)] items-end overflow-hidden bg-ink text-paper">
      <picture>
        <source type="image/avif" srcSet={HERO_AVIF_SRCSET} sizes={HERO_SIZES} />
        <img
          src={heroImg}
          srcSet={HERO_SRCSET}
          sizes={HERO_SIZES}
          width={1536}
          height={1152}
          alt="GRYT runners gathered for a group photo on the autumn trail after a Saturday run"
          className="absolute inset-x-0 top-0 -z-10 h-[60%] w-full object-cover object-bottom md:h-full md:object-[50%_70%]"
          fetchPriority="high"
          decoding="async"
        />
      </picture>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-ink from-40% via-ink/65 via-60% to-ink/15 md:from-0% md:via-ink/75 md:via-50% md:to-ink/30" />
      <div className="home-hero-pad w-full px-5 pb-8 pt-16 sm:px-12 md:pb-16 lg:px-24"><div className="mx-auto max-w-[1180px]">
        <GrytBear className="home-hero-crest h-28 w-28 md:h-44 md:w-44" />
        <h1 className="home-hero-title display-condensed mt-4 text-[clamp(50px,13.5vw,128px)] text-paper md:mt-6">
          Do hard things <span className="text-blue md:block">together.</span>
        </h1>
        <p className="mt-4 max-w-[520px] text-[18px] leading-[1.45] text-paper md:text-[20px]">
          Saturday, 7 AM. Same lot. All paces. Nobody left behind.
        </p>
        <a
          href="#join"
          className="mt-6 inline-flex min-h-14 w-full items-center justify-center bg-blue px-8 font-condensed text-xl font-bold uppercase tracking-[0.04em] text-ink transition-colors hover:bg-paper active:translate-y-px motion-reduce:active:translate-y-0 sm:w-auto"
        >
          RSVP for Saturday
        </a>
        <p className="mt-5 text-[15px] leading-snug text-paper">
          <span className="font-semibold">Next run: {nextRunLine()}</span>
          <span className="block text-paper/85">212 Valley Brook Road, McMurray</span>
        </p>
      </div></div>
    </section>
  );
}

function RSVP() {
  const heroVariant = useHeroVariant();
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [source, setSource] = useState("");
  const [partySize, setPartySize] = useState(1);
  const [firstTimer, setFirstTimer] = useState(false);
  const [pace, setPace] = useState<RsvpPace | null>(null);
  const [song, setSong] = useState("");
  const [songCreditOk, setSongCreditOk] = useState(false);
  const [submittedParty, setSubmittedParty] = useState(1);
  const [submittedFirstTimer, setSubmittedFirstTimer] = useState(false);
  const [days, setDays] = useState<Record<RsvpDay, boolean>>({ sat: true });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submittedDays, setSubmittedDays] = useState<RsvpDay[]>([]);
  const [waiverOnFile, setWaiverOnFile] = useState(false);


  // Hand the RSVP details to the waiver in memory — no URL parameters.
  const waiverPrefill = useMemo(() => {
    const c = contact.trim();
    const isEmail = /@/.test(c);
    return {
      name: name.trim(),
      email: isEmail ? c.toLowerCase() : "",
      phone: isEmail ? "" : c,
    };
  }, [name, contact]);

  const toggleDay = (d: RsvpDay) => setDays((p) => ({ ...p, [d]: !p[d] }));

  // Allow "RSVP Saturday" buttons elsewhere on the page to deep-link into this form.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const applyHash = () => {
      const h = window.location.hash.replace("#", "").toLowerCase();
      if (h === "join-sat" || h === "join-tue" || h === "join-both") {
        setDays({ sat: true });
        document.getElementById("join")?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
          block: "start",
        });
      }
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  // Restore a completed submission from secure server-side storage. The
  // browser only carries an opaque httpOnly cookie — nothing in the URL.
  useEffect(() => {
    let cancelled = false;
    loadSignupSession()
      .then((session) => {
        if (cancelled || !session || !session.rsvpAt) return;
        setName(session.name ?? "");
        setContact(session.contact ?? "");
        setWaiverOnFile(Boolean(session.waiver));
        // Only show the confirmation when the stored RSVP is for the run that
        // is actually coming up. Otherwise prefill the form so a returning
        // runner can RSVP for this week.
        if (session.eventLabel && session.eventLabel === dayEventLabel("sat")) {
          setSubmittedDays(["sat"]);
          setSubmitted(true);
        }
      })
      .catch(() => {
        // no stored submission — show the form
      });
    return () => {
      cancelled = true;
    };
  }, []);


  const submit = async () => {
    if (!name.trim() || !contact.trim()) {
      setError("Add your name and email so we can send your confirmation.");
      track("rsvp_submit_blocked", {
        reason: "missing_contact",
        hero_variant: heroVariant ?? "unknown",
      });
      return;
    }
    if (!isRsvpEmail(contact)) {
      setError("That email doesn't look right. Check it so your confirmation arrives.");
      track("rsvp_submit_blocked", {
        reason: "invalid_email",
        hero_variant: heroVariant ?? "unknown",
      });
      return;
    }
    if (!pace) {
      setError("Pick your pace so we know who you'll run with.");
      track("rsvp_submit_blocked", {
        reason: "missing_pace",
        hero_variant: heroVariant ?? "unknown",
      });
      return;
    }
    const selected = (Object.keys(days) as RsvpDay[]).filter((d) => days[d]);
    if (selected.length === 0) {
      setError("Confirm Saturday to save your spot.");
      track("rsvp_submit_blocked", {
        reason: "no_day_selected",
        hero_variant: heroVariant ?? "unknown",
      });
      return;
    }
    setError(null);
    setSubmitting(true);
    const contactIsEmail = /@/.test(contact.trim());
    track("rsvp_submit_attempt", {
      hero_variant: heroVariant ?? "unknown",
      days: selected.join(","),
      day_count: selected.length,
      contact_kind: contactIsEmail ? "email" : "phone",
      source: source || "unspecified",
    });
    try {
      // One RSVP per selected day so each gets the right event label + calendar.
      const results = await Promise.all(
        selected.map((d) =>
          fetch("/api/public/rsvp", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: name.trim(),
              contact: contact.trim(),
              source: source || null,
              eventLabel: dayEventLabel(d),
              ...(d === "sat"
                ? { eventId: canonicalOccurrence().id, eventVersion: canonicalOccurrence().version }
                : {}),

              heroVariant: heroVariant ?? null,
              partySize,
              firstTimer,
              pace,
              // Song only rides along with the Saturday RSVP.
              ...(d === "sat" && song.trim()
                ? { song: song.trim(), songCreditOk }
                : {}),
            }),
          }),
        ),
      );
      const failed = results.find((r) => !r.ok);
      if (failed) {
        const data = await failed.json().catch(() => ({}));
        setError(data?.error || "Something went wrong. Try again in a moment.");
        track("rsvp_submit_error", {
          hero_variant: heroVariant ?? "unknown",
          status: failed.status,
          reason: "server_error",
        });
        return;
      }
      setSubmittedDays(selected);
      setSubmittedParty(partySize);
      setSubmittedFirstTimer(firstTimer);
      setSubmitted(true);
      track("rsvp_submit_success", {
        hero_variant: heroVariant ?? "unknown",
        days: selected.join(","),
        day_count: selected.length,
        party_size: partySize,
        first_timer: firstTimer,
        pace,
        has_song: Boolean(song.trim()),
        song_credit_ok: Boolean(song.trim()) && songCreditOk,
        contact_kind: contactIsEmail ? "email" : "phone",
        source: source || "unspecified",
      });
      // Also emit a Saturday-only conversion so GA4 goals can key off it.
      let saturdayFired = false;
      if (selected.includes("sat")) {
        track("rsvp_saturday_success", {
          hero_variant: heroVariant ?? "unknown",
        });
        saturdayFired = true;
      }
      // Client-side validation: if the selected day label contains "Saturday"
      // but the conversion event did not fire, warn loudly so the GA4 goal
      // wiring can be fixed. Runs on a microtask so any thrown track() error
      // settles first.
      queueMicrotask(() => {
        const hasSaturday = selected.some((d) =>
          (DAY_LABEL[d] ?? "").toLowerCase().includes("saturday"),
        );
        if (hasSaturday && !saturdayFired) {
          // eslint-disable-next-line no-console
          console.warn(
            "[analytics] rsvp_saturday_success was NOT fired despite a Saturday selection.",
            { selected, hero_variant: heroVariant ?? "unknown" },
          );
          track("rsvp_saturday_missing", {
            hero_variant: heroVariant ?? "unknown",
            days: selected.join(","),
          });
        }
      });
      // Save a tiny prefill so the waiver page can auto-populate.
      try {
        const contactStr = contact.trim();
        const looksLikeEmail = /@/.test(contactStr);
        localStorage.setItem(
          "gryt_rsvp_prefill",
          JSON.stringify({
            name: name.trim(),
            email: looksLikeEmail ? contactStr.toLowerCase() : "",
            phone: looksLikeEmail ? "" : contactStr,
          }),
        );
      } catch {
        // ignore
      }
    } catch {
      setError("Network error. Please try again.");
      track("rsvp_submit_error", {
        hero_variant: heroVariant ?? "unknown",
        reason: "network_error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="join"
      className="on-dark relative overflow-hidden bg-ink text-paper py-16 md:py-24 px-5 sm:px-12 lg:px-24 scroll-mt-[68px]"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(rgba(137,207,240,0.22) 1.5px, transparent 2px)",
          backgroundSize: "12px 12px",
          maskImage: "radial-gradient(ellipse at 85% 10%, #000, transparent 60%)",
          WebkitMaskImage: "radial-gradient(ellipse at 85% 10%, #000, transparent 60%)",
        }}
      />
      <div className="relative mx-auto grid max-w-[1080px] items-start gap-8 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-10">
        <div className="min-w-0">
          {skippedThisWeek() ? (
            <div className="mb-5 border border-brand/60 bg-brand/10 px-4 py-3 text-[15px] leading-[1.5] text-paper">
              <span className="eyebrow text-blue block mb-1">Run cancelled</span>
              {skippedThisWeek()!.note ?? "This Saturday's run is off."} Next run:{" "}
              {new Date(canonicalOccurrence().localDate + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", timeZone: "UTC" })}, 7:00 AM.
            </div>
          ) : null}

          <h2 className="display-condensed text-paper text-[clamp(52px,14vw,84px)] mb-5">
            {skippedThisWeek() ? "RSVP for the next run." : "RSVP for this Saturday."}
          </h2>
          <p className="text-[17px] leading-[1.6] text-paper/80 max-w-[440px]">
            One note Friday. One wave Saturday morning. That's it.
          </p>
          <Link
            to="/saturday"
            className="mt-5 inline-flex min-h-11 items-center text-[14px] font-semibold text-blue underline underline-offset-4 hover:text-paper transition-colors"
          >
            See Saturday's run details, weather &amp; post-run coffee
          </Link>
        </div>

        <div className="on-light min-w-0 scroll-mt-24 bg-paper text-ink p-5 sm:p-7 md:p-9 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-start">
          {!submitted ? (
            <div>
              <div className="display-condensed text-ink text-[32px] mb-5">
                I'm in this week
              </div>
              <label className="block text-sm font-semibold text-ink mb-2">
                This week's run
              </label>
              <div className="flex flex-col gap-2 mb-4">
                <div className="flex items-center gap-3 border-[1.5px] border-ink bg-white px-3.5 py-3">
                  <span aria-hidden="true" className="w-5 h-5 flex items-center justify-center bg-ink text-paper text-[11px]">✓</span>
                  <span className="text-sm font-semibold text-ink">Saturday GRYT Run</span>
                  <span className="text-xs text-ink/70 ml-auto">7:00 AM</span>
                </div>
              </div>
              {[
                {
                  label: "First name",
                  placeholder: "What do we call you?",
                  value: name,
                  set: setName,
                  type: "text",
                },
                {
                  label: "Email",
                  placeholder: "So we can send your confirmation",
                  value: contact,
                  set: setContact,
                  type: "email",
                },
              ].map((f) => (
                <div key={f.label}>
                  <label htmlFor={`rsvp-${f.type}`} className="block text-sm font-semibold text-ink mb-1.5">
                    {f.label}
                  </label>
                  <input
                    id={`rsvp-${f.type}`}
                    aria-required="true"
                    aria-describedby={error ? "rsvp-error" : undefined}
                    type={f.type}
                    inputMode={f.type === "email" ? "email" : "text"}
                    autoComplete={f.type === "email" ? "email" : "given-name"}
                    value={f.value}
                    onChange={(e) => f.set(e.target.value)}
                    placeholder={f.placeholder}
                    className="w-full text-base text-ink bg-white border-[1.5px] border-n-500 min-h-12 px-3.5 py-3 mb-4 placeholder:text-n-500 focus:border-ink"
                  />
                </div>
              ))}
              <div id="rsvp-pace-label" className="block text-sm font-semibold text-ink mb-1.5">
                Your pace
              </div>
              <div role="group" aria-labelledby="rsvp-pace-label" aria-description="Required" aria-describedby={error ? "rsvp-error" : undefined} className="grid grid-cols-2 gap-2 mb-4">
                {RSVP_PACES.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setPace(p.value)}
                    aria-pressed={pace === p.value}
                    className={`min-h-12 border-[1.5px] px-2 py-3 text-sm font-bold transition-colors ${
                      pace === p.value
                        ? "border-ink bg-blue text-ink"
                        : "border-n-500 bg-white text-ink hover:border-ink"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <label id="rsvp-party-label" className="block text-sm font-semibold text-ink mb-1.5">
                How many coming?
              </label>
              <div role="group" aria-labelledby="rsvp-party-label" className="flex gap-2 max-[332px]:gap-1 mb-4">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPartySize(n)}
                    aria-pressed={partySize === n}
                    className={`flex-1 min-h-12 border-[1.5px] py-3 text-base font-bold transition-colors ${
                      partySize === n
                        ? "border-ink bg-blue text-ink"
                        : "border-n-500 bg-white text-ink hover:border-ink"
                    }`}
                  >
                    {n === 5 ? "5+" : n}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setFirstTimer((v) => !v)}
                aria-pressed={firstTimer}
                className={`w-full min-h-12 flex items-center gap-3 border-[1.5px] px-3.5 py-3 mb-4 text-left transition-colors ${
                  firstTimer ? "border-ink bg-white" : "border-n-500 bg-white hover:border-ink"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-4 h-4 shrink-0 flex items-center justify-center text-[10px] border-[1.5px] border-ink ${
                    firstTimer ? "bg-ink text-white" : "bg-white text-transparent"
                  }`}
                >
                  ✓
                </span>
                <span className="text-sm font-semibold text-ink">
                  First time running with us
                </span>
              </button>
              <label htmlFor="rsvp-song" className="block text-sm font-semibold text-ink mb-1.5">
                One song that gets you out the door?{" "}
                <span className="font-normal text-ink/70">Optional</span>
              </label>
              <input
                id="rsvp-song"
                value={song}
                onChange={(e) => setSong(e.target.value)}
                maxLength={200}
                autoComplete="off"
                placeholder="Song and artist, like Dreams - Fleetwood Mac"
                aria-describedby="rsvp-song-help"
                className="w-full text-base text-ink bg-white border-[1.5px] border-n-500 min-h-12 px-3.5 py-3 mb-1.5 placeholder:text-n-500 focus:border-ink"
              />
              <p id="rsvp-song-help" className="text-xs leading-[1.5] text-ink/60 mb-3">
                It goes on this week's GRYT Run #{canonicalOccurrence().runNumber} playlist.
              </p>
              {song.trim() ? (
                <button
                  type="button"
                  onClick={() => setSongCreditOk((v) => !v)}
                  aria-pressed={songCreditOk}
                  className={`w-full min-h-12 flex items-center gap-3 border-[1.5px] px-3.5 py-3 mb-4 text-left transition-colors ${
                    songCreditOk ? "border-ink bg-white" : "border-n-500 bg-white hover:border-ink"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-4 h-4 shrink-0 flex items-center justify-center text-[10px] border-[1.5px] border-ink ${
                      songCreditOk ? "bg-ink text-white" : "bg-white text-transparent"
                    }`}
                  >
                    ✓
                  </span>
                  <span className="text-sm font-semibold text-ink">
                    Put my first name next to it in the run report
                  </span>
                </button>
              ) : (
                <div className="mb-1" />
              )}
              <label htmlFor="rsvp-source" className="block text-sm font-semibold text-ink mb-1.5">
                How'd you find us?
              </label>
              <select
                id="rsvp-source"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full text-base text-ink bg-white border-[1.5px] border-n-500 min-h-12 px-3.5 py-3 mb-4 placeholder:text-n-500 focus:border-ink"
              >
                <option value="">Pick one</option>
                <option value="Friend">A friend</option>
                <option value="Instagram">Instagram</option>
                <option value="Strava">Strava</option>
                <option value="Google">Google</option>
                <option value="AI assistant">ChatGPT, Perplexity or another AI</option>
                <option value="Press or podcast">A news story or podcast</option>
                <option value="Store">Fleet Feet or another running store</option>
                <option value="Partner">A GRYT partner or sponsor</option>
                <option value="Trail">Saw you on the trail</option>
                <option value="Other">Other</option>
              </select>
              {error && (
                <div id="rsvp-error" role="alert" className="text-[13px] text-[#b23a2e] mb-3.5">{error}</div>
              )}
              <button
                onClick={submit}
                disabled={submitting}
                aria-describedby={error ? "rsvp-error" : undefined}
                className="active:translate-y-px motion-reduce:active:translate-y-0 w-full min-h-14 text-base font-bold tracking-[0.1em] uppercase py-4 bg-blue text-ink hover:bg-ink hover:text-white transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                style={{ fontFamily: "var(--font-body)" }}
              >
                {submitting ? "Sending…" : "I'm in."}
              </button>
              <p className="mt-3.5 text-xs leading-[1.5] text-ink/70 text-center">
                Free, always. One reminder Friday, one Saturday. Unsubscribe anytime.
              </p>
              <p className="mt-2 text-xs leading-[1.5] text-ink/70 text-center">
                We'll only use this to send run reminders and GRYT updates. No spam.
              </p>
              <p className="mt-2 text-xs text-center">
                <Link to="/privacy" className="inline-flex min-h-11 items-center text-ink/75 underline hover:text-ink transition-colors">
                  Privacy Policy
                </Link>
              </p>
            </div>
          ) : (
            <RSVPConfirmation
              name={name}
              contact={contact}
              days={submittedDays}
              prefill={waiverPrefill}
              waiverOnFile={waiverOnFile}
              partySize={submittedParty}
              firstTimer={submittedFirstTimer}
              onReset={() => {
                void clearSignupSession().catch(() => {});
                setWaiverOnFile(false);
                setSubmitted(false);
                setSubmittedDays([]);
                setName("");
                setContact("");
                setSource("");
                setPartySize(1);
                setFirstTimer(false);
                setPace(null);


              }}
            />
          )}

        </div>

      </div>
    </section>
  );
}

/** The one practical block: when, where, route, directions, calendar and weather. */
function SaturdayPlan() {
  const rowCls = "grid grid-cols-[84px_minmax(0,1fr)] gap-4 border-b border-foreground/15 py-4";
  const keyCls = "eyebrow pt-1 text-foreground";
  const linkCls = "inline-flex min-h-11 items-center font-semibold text-foreground underline underline-offset-4";
  return (
    <section id="details" aria-labelledby="plan-title" className="scroll-mt-[68px] border-t border-foreground/15 bg-background px-5 pt-14 pb-12 text-foreground sm:px-12 md:pt-20 md:pb-16 lg:px-24">
      <div className="mx-auto max-w-[1180px]">
        <h2 id="plan-title" className="display-condensed text-[clamp(44px,11vw,88px)]">The plan</h2>
        <p className="mt-6 max-w-[640px] text-[18px] leading-[1.6] md:text-[20px]">
          GRYT is a crew in the South Hills. Every Saturday at 7 AM we meet at 212 Valley Brook Road in McMurray,
          walk, jog, or run the Montour/Peters Trail, and finish together. No membership. No pace requirement. Most
          people come alone the first time.
        </p>
        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <dl className="min-w-0 border-t-2 border-foreground text-[16px] leading-[1.5]">
            <div className={rowCls}>
              <dt className={keyCls}>When</dt>
              <dd>
                <span className="font-semibold">Every Saturday, 7:00 AM</span>
                <span className="block text-foreground/80">Next run: {nextRunLine()}</span>
                <span className="mt-1 flex flex-wrap gap-x-5">
                  <a href={nextSaturdayIcsDataUrl()} download={nextSaturdayIcsFilename()} className={linkCls}>Add to Apple or Outlook</a>
                  <a href={SAT_CAL_URL} target="_blank" rel="noopener noreferrer" className={linkCls}>Add to Google Calendar</a>
                </span>
              </dd>
            </div>
            <div className={rowCls}>
              <dt className={keyCls}>Where</dt>
              <dd>
                <span className="font-semibold">212 Valley Brook Road, McMurray</span>
                <span className="block text-foreground/80">Free parking in the lot. Meet by the trail sign.</span>
                <a href="https://www.google.com/maps/dir/?api=1&destination=212%20Valley%20Brook%20Road%2C%20McMurray%2C%20PA" target="_blank" rel="noopener noreferrer" className={linkCls}>Get directions</a>
              </dd>
            </div>
            <div className={rowCls}>
              <dt className={keyCls}>Route</dt>
              <dd>
                <span className="font-semibold">Montour/Peters Trail</span>
                <span className="block text-foreground/80">About 4 miles; turn around sooner or go longer. Flat, paved, and out and back.</span>
                <a href={ROUTE_URL} target="_blank" rel="noopener noreferrer" className={linkCls}>Open the route on Strava</a>
              </dd>
            </div>
          </dl>
          <div className="min-w-0">
            <SaturdayWeather embedded />
          </div>
        </div>
        <div className="mt-10 max-w-[640px] border-t border-foreground/15 pt-6">
          <div className="flex flex-wrap gap-x-8 gap-y-1">
            <Link to="/resources/playbooks/saturday-runs-what-to-expect" className={linkCls}>What to expect your first Saturday</Link>
            <Link to="/resources" className={linkCls}>Runner library</Link>
          </div>
          <p className="mt-4 text-base leading-relaxed text-foreground/75">
            First time? RSVP and sign the short waiver before you run. <Link to="/waiver" className="underline underline-offset-4">Read and sign the waiver</Link>.
          </p>
          <p className="mt-3 text-base leading-relaxed text-foreground/75">
            Founded by Nick and Laura Merich. <Link to="/about" className="underline underline-offset-4">Meet the founders</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}

/** Mask the contact so the confirmation can echo it back without exposing it in full. */
function maskContact(raw: string): string {
  const c = raw.trim();
  if (!c) return "";
  if (c.includes("@")) {
    const [user, domain] = c.split("@");
    const head = user.slice(0, 2);
    return `${head}${"•".repeat(Math.max(user.length - 2, 2))}@${domain}`;
  }
  const digits = c.replace(/\D/g, "");
  return digits.length >= 4 ? `••• ••• ${digits.slice(-4)}` : c;
}

function RSVPConfirmation({
  name,
  contact,
  days,
  prefill,
  waiverOnFile = false,
  partySize = 1,
  firstTimer = false,
  onReset,
}: {
  name: string;
  contact: string;
  days: RsvpDay[];
  prefill?: WaiverPrefill;
  waiverOnFile?: boolean;
  partySize?: number;
  firstTimer?: boolean;
  onReset: () => void;
}) {
  const [waiverSigned, setWaiverSigned] = useState(waiverOnFile);

  const firstName = name.trim().split(/\s+/)[0] || "Runner";
  const masked = maskContact(contact);

  const rows: Array<[string, React.ReactNode]> = [
    ["Runner", name.trim() || "Not given"],
    ["Contact", masked || "Not given"],
    ["RSVP", days.map((d) => DAY_LABEL[d]).join(" · ") || "Saturday · GRYT Run"],
    [
      "Heads",
      partySize > 1
        ? `${partySize === 5 ? "5+" : partySize} · you plus ${partySize === 5 ? "4 or more" : partySize - 1}`
        : "Just you",
    ],
    ...(firstTimer
      ? ([["First run", "We'll look for you. Come 10 min early."]] as Array<
          [string, React.ReactNode]
        >)
      : []),
    ["Waiver", waiverSigned ? `Signed · covered through ${ACTIVE_WAIVER.coverageEndShort}` : "Not signed yet"],
    ["When", nextSaturdayLabelLong()],
    [
      "Where",
      <>
        212 Valley Brook Road, McMurray ·{" "}
        <a
          href="https://www.google.com/maps/dir/?api=1&destination=212%20Valley%20Brook%20Road%2C%20McMurray%2C%20PA"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-ink"
        >
          Directions
        </a>
      </>,
    ],
  ];

  return (
    <div className="rsvp-confirm-in" role="status" aria-live="polite">
      <div className="flex items-center gap-2.5 mb-3.5">
        <span aria-hidden="true" className="rsvp-check-pop shrink-0 w-[34px] h-[34px] bg-blue flex items-center justify-center display-condensed text-ink text-xl">
          ✓
        </span>
        <span className="min-w-0 [overflow-wrap:anywhere] display-condensed text-ink text-[24px]">
          You're in, {firstName}.
        </span>
      </div>

      <div className="border-[1.5px] border-ink mb-5">
        <div className="text-xs font-bold tracking-[0.14em] uppercase text-foreground bg-background px-3.5 py-2">
          Your confirmation
        </div>
        <dl className="divide-y divide-[#d8d4cb]">
          {rows.map(([label, value]) => (
            <div key={label} className="flex gap-3 px-3.5 py-2.5">
              <dt className="w-[84px] shrink-0 text-xs font-bold tracking-[0.14em] uppercase text-ink/70 pt-[3px]">
                {label}
              </dt>
              <dd className="min-w-0 [overflow-wrap:anywhere] text-[13px] leading-[1.5] text-ink/85">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="border-y border-[#d8d4cb] py-4 mb-5 flex flex-col gap-3">
        <div className="text-xs font-bold tracking-[0.14em] uppercase text-ink/70">
          Add to your calendar
        </div>
        <div className="flex flex-col gap-2">
          {days.map((d) => (
            <a
              key={d}
              href={DAY_CAL[d]}
              target="_blank"
              rel="noopener"
              className="active:translate-y-px motion-reduce:active:translate-y-0 flex items-center justify-between gap-3 min-h-12 border-[1.5px] border-ink px-3.5 py-2.5 text-sm font-semibold text-ink hover:bg-ink hover:text-paper transition-colors"
            >
              <span>Add {DAY_LABEL[d]}</span>
              <span className="text-xs tracking-[0.1em] uppercase opacity-70">7:00 AM</span>
            </a>
          ))}
          <a
            href={nextSaturdayIcsDataUrl()}
            download={nextSaturdayIcsFilename()}
            className="active:translate-y-px motion-reduce:active:translate-y-0 flex items-center justify-between gap-3 min-h-12 border border-[#d8d4cb] px-3.5 py-2.5 text-sm font-semibold text-ink hover:border-ink transition-colors"
          >
            <span>Download .ics (Apple, Outlook)</span>
            <span className="text-xs tracking-[0.1em] uppercase opacity-70">One run</span>
          </a>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <Link
            to="/saturday"
            className="text-xs font-bold uppercase tracking-[0.14em] text-ink hover:decoration-ink underline underline-offset-4"
          >
            Saturday details, weather &amp; coffee
          </Link>
          {days.map((d) => (
            <a
              key={d}
              href={STRAVA_EVENT_URL[d]}
              target="_blank"
              rel="noopener"
              className="text-xs font-bold uppercase tracking-[0.14em] text-ink/70 hover:text-ink underline underline-offset-4"
            >
              Open Saturday on Strava ↗
            </a>
          ))}
        </div>
        <div className="text-xs text-ink/70">
          Recurring weekly event. Shows up every Saturday.
        </div>
      </div>

      <RSVPWaiverBlock prefill={prefill} onStatusChange={setWaiverSigned} />

      <BringAFriend
        dateLabel={new Date(canonicalOccurrence().startUtc).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          timeZone: "America/New_York",
        })}
      />

      <a
        href={STRAVA_CLUB}
        target="_blank"
        rel="noopener"
        className="active:translate-y-px motion-reduce:active:translate-y-0 text-[13px] font-bold tracking-[0.1em] uppercase py-4 bg-transparent text-ink border-[1.5px] border-ink text-center hover:bg-ink hover:text-paper transition-colors block mt-4"
      >
        Join the Strava club
      </a>
      <button
        onClick={onReset}
        className="active:translate-y-px motion-reduce:active:translate-y-0 mt-4 min-h-12 w-full bg-transparent text-sm font-semibold text-ink/70 hover:text-ink underline"
      >
        RSVP someone else
      </button>
      <p className="mt-3 text-xs leading-[1.5] text-ink/70 text-center">
        Your details stay on this device and in our private roster. Nothing personal is ever put in the web address.
      </p>
    </div>
  );
}


function RunnerHighlights() {
  const [failedPhotos, setFailedPhotos] = useState<string[]>([]);
  const photos = [
    { src: photo1.url, alt: "GRYT runners standing together at the trailhead", caption: "At the trailhead", layout: "col-span-2 row-span-2", position: "center" },
    { src: photo6.url, alt: "A group of GRYT runners gathered beside the wooded trail", caption: "Beside the trail", layout: "", position: "center" },
    { src: photo2.url, alt: "Runners smiling for a group selfie on a sunny morning", caption: "Before the run", layout: "", position: "center" },
    { src: photo7.url, alt: "GRYT runners gathered in the parking lot before their run", caption: "In the lot", layout: "", position: "center" },
    { src: photo8.url, alt: "A large group of runners posing together after a Saturday run", caption: "After the run", layout: "", position: "center" },
    { src: photoBridge.url, alt: "Several runners crossing a wooden bridge on the Montour Trail", caption: "On the Montour Trail", layout: "col-span-2", position: "center" },
    { src: photo3.url, alt: "Runners pausing together on the trail under an open morning sky", caption: "Out on the trail", layout: "col-span-2", position: "center" },
  ];
  return (
    <section id="gryt-100" aria-labelledby="runner-highlights-title" className="border-y border-foreground/15 bg-background text-foreground px-5 py-12 sm:px-12 md:py-16 lg:px-24">
      <div className="mx-auto max-w-[1180px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="runner-highlights-title" className="display-condensed text-[clamp(40px,10vw,76px)] leading-[0.95] tracking-normal">THE PEOPLE WHO SHOW UP.</h2>
          <p className="max-w-sm text-base leading-relaxed text-foreground/80">Different faces. Different paces. Saturdays together.</p>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {photos.map(photo => (
            <figure key={photo.src} className={`relative min-w-0 overflow-hidden bg-foreground/5 ${photo.layout}`}>
              {failedPhotos.includes(photo.src) ? (
                <div role="status" className="flex h-full min-h-40 items-center justify-center p-6 text-center text-base text-foreground">
                  {photo.caption}. Photo unavailable.
                </div>
              ) : (
                <img src={photo.src} alt={photo.alt} width={800} height={600} loading="lazy" decoding="async"
                  onError={() => setFailedPhotos(previous => [...previous, photo.src])}
                  className="block aspect-[4/3] h-full w-full object-cover"
                  style={{ objectPosition: photo.position }} />
              )}
              <figcaption className="sr-only">{photo.caption}</figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2 border-t border-foreground/20 pt-6">
          <Button asChild variant="link" className="min-h-12 max-w-full px-0 py-3 text-lg font-semibold text-foreground underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-4 focus-visible:ring-offset-background">
            <Link to="/resources/people-who-show-up-hileem">Read Hileem’s story</Link>
          </Button>
          <Button asChild variant="link" className="min-h-12 max-w-full px-0 py-3 text-lg font-semibold text-foreground underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-4 focus-visible:ring-offset-background">
            <Link to="/resources">Explore runner stories</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

// ---------- Inline waiver flow ----------

const TODAY_ISO = () => new Date().toISOString().slice(0, 10);

type WaiverForm = {
  full_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  signature_text: string;
  agree_release: boolean;
  agree_fitness: boolean;
  agree_adult: boolean;
};

/** RSVP details handed to the waiver in memory only — never via the URL. */
type WaiverPrefill = { name?: string; email?: string; phone?: string };


function RSVPWaiverBlock({
  prefill,
  onStatusChange,
}: {
  prefill?: WaiverPrefill;
  onStatusChange?: (signed: boolean) => void;
}) {
  const [waiver, setWaiver] = useState<StoredWaiverReceipt | null>(null);

  useEffect(() => {
    const stored = readStoredWaiver();
    if (stored) {
      setWaiver(stored);
      onStatusChange?.(true);
    }
  }, []);


  if (waiver) {
    return (
      <div className="border border-ink p-4 flex items-center gap-3 bg-background/5">
        <span aria-hidden="true" className="w-7 h-7 bg-blue flex items-center justify-center text-ink text-[12px] font-bold shrink-0">✓</span>
        <div>
          <p className="text-[13px] font-semibold text-ink">Waiver completed</p>
          <p className="text-[11px] text-ink/60">Signed {waiver.signed_on} · Covered through {waiverSeasonInfo(waiver.season).coverageEndShort}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="text-xs font-bold tracking-[0.14em] uppercase text-ink/70 mb-2">
        Last step · Sign the {ACTIVE_WAIVER.season} waiver
      </div>
      <p className="text-[13px] leading-[1.55] text-ink/70 mb-3">
        We carried your name and contact over. One signature covers you through {ACTIVE_WAIVER.coverageEndShort}.
      </p>
      <InlineWaiver
        prefill={prefill}
        autoOpen
        compact
        onSigned={() => onStatusChange?.(true)}
      />

    </div>
  );
}

const EMPTY_FORM: WaiverForm = {
  full_name: "",
  email: "",
  phone: "",
  date_of_birth: "",
  emergency_contact_name: "",
  emergency_contact_phone: "",
  signature_text: "",
  agree_release: false,
  agree_fitness: false,
  agree_adult: false,
};

// Only the active season's key. Older keys (gryt_waiver_2026) stay in place
// and are never read here, so they cannot mark the active season signed.
const WAIVER_STORAGE_KEY = ACTIVE_WAIVER.storageKey;

function readStoredWaiver(): StoredWaiverReceipt | null {
  try {
    return activeStoredWaiverReceipt(localStorage);
  } catch {
    return null;
  }
}

function saveStoredWaiver(v: StoredWaiverReceipt) {
  try {
    localStorage.setItem(WAIVER_STORAGE_KEY, JSON.stringify(v));
  } catch {
    // ignore
  }
}

function InlineWaiver({
  prefill,
  autoOpen = false,
  compact = false,
  onSigned,
}: {
  prefill?: WaiverPrefill;
  autoOpen?: boolean;
  compact?: boolean;
  onSigned?: () => void;
}) {
  const sign = useServerFn(signWaiver);
  const [open, setOpen] = useState(autoOpen);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<WaiverForm>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<StoredWaiverReceipt | null>(null);

  useEffect(() => {
    const stored = readStoredWaiver();
    if (stored) {
      setDone(stored);
      onSigned?.();
    }
  }, []);


  // Carry RSVP details straight across in memory — never through the URL.
  useEffect(() => {
    if (!prefill) return;
    setForm((f) => ({
      ...f,
      full_name: f.full_name || (prefill.name ?? ""),
      email: f.email || (prefill.email ?? ""),
      phone: f.phone || (prefill.phone ?? ""),
    }));
  }, [prefill?.name, prefill?.email, prefill?.phone]);

  const set = <K extends keyof WaiverForm>(k: K, v: WaiverForm[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const age = useMemo(() => {
    if (!form.date_of_birth) return null;
    const d = new Date(form.date_of_birth);
    const now = new Date();
    let a = now.getFullYear() - d.getFullYear();
    const m = now.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) a--;
    return a;
  }, [form.date_of_birth]);

  const isMinor = age !== null && age < 18;
  const sigMatches =
    form.signature_text.trim().length > 0 &&
    form.signature_text.trim().toLowerCase() === form.full_name.trim().toLowerCase();

  const step2Valid =
    form.full_name.trim().length > 1 &&
    /.+@.+\..+/.test(form.email) &&
    form.date_of_birth.length > 0 &&
    !isMinor &&
    form.emergency_contact_name.trim().length > 0 &&
    form.emergency_contact_phone.trim().length > 0;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await sign({
        data: {
          full_name: form.full_name,
          email: form.email,
          phone: form.phone,
          date_of_birth: form.date_of_birth,
          emergency_contact_name: form.emergency_contact_name,
          emergency_contact_phone: form.emergency_contact_phone,
          signature_text: form.signature_text,
          agree_release: form.agree_release as true,
          agree_fitness: form.agree_fitness as true,
          agree_adult: form.agree_adult as true,
          waiver_version: ACTIVE_WAIVER.version,
        },
      });
      const result: StoredWaiverReceipt = {
        id: res.id,
        signed_on: res.signed_on,
        name: form.full_name.trim(),
        // The server says which season it wrote; a reply without one is 2026.
        season: seasonOfSignature(res as { season?: number }),
      };
      // Only an active-season row is saved or shown as completed.
      if (result.season !== ACTIVE_WAIVER_SEASON) {
        throw new Error("This page is out of date. Refresh and sign again.");
      }
      setDone(result);
      saveStoredWaiver(result);
      onSigned?.();

    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className={compact ? "" : "mt-6"} role="status" aria-live="polite">
        <div className="inline-flex items-center gap-2.5 bg-background text-foreground px-4 py-3 border border-foreground/20">
          <span className="w-6 h-6 bg-blue flex items-center justify-center text-ink text-[13px] font-bold">✓</span>
          <span className="text-[13px] font-semibold tracking-[0.04em]">
            Waiver done. Covered through {waiverSeasonInfo(done.season).coverageEndShort}
          </span>
        </div>
        <p className="mt-2 text-[12px] text-[#13313f]">
          Signed on {done.signed_on} · {done.name}
        </p>
      </div>
    );
  }

  if (!open) {
    return (
      <div className="mt-6">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-block text-sm font-bold tracking-[0.1em] uppercase px-7 py-4 border-2 border-ink text-ink hover:bg-background hover:text-foreground transition-colors"
          style={{ fontFamily: "var(--font-body)" }}
        >
          Sign the {ACTIVE_WAIVER.season} waiver →
        </button>
        <p className="mt-3 text-[13px] text-[#13313f]">
          One signature covers you through {ACTIVE_WAIVER.coverageEndShort}. Takes about a minute.
        </p>
      </div>
    );
  }

  return (
    <div className={`border-2 border-ink bg-background text-foreground ${compact ? "" : "mt-10"}`}>
      {/* Step header */}
      <div className="flex items-stretch border-b border-foreground/15">
        {[1, 2, 3].map((n) => {
          const labels = ["Read", "Your info", "Sign"];
          const active = step === n;
          const past = step > n;
          return (
            <button
              key={n}
              type="button"
              onClick={() => {
                if (n < step) setStep(n as 1 | 2 | 3);
              }}
              className={`flex-1 px-4 py-4 text-left border-r border-foreground/15 last:border-r-0 transition-colors ${
                active ? "bg-blue text-ink" : past ? "bg-ink text-white" : "bg-background text-foreground/70"
              }`}
            >
              <div className="text-[11px] font-bold tracking-[0.14em] uppercase opacity-80">
                Step {n}
              </div>
              <div className="display-condensed text-[20px] leading-tight">{labels[n - 1]}</div>
            </button>
          );
        })}
      </div>

      <div className={compact ? "p-5" : "p-7 md:p-10"}>
        {step === 1 && (
          <div>
            <h3 className="display-condensed text-foreground text-[26px] mb-2">
              Release of liability · {ACTIVE_WAIVER.season} season
            </h3>
            <p className="text-[12px] tracking-[0.14em] uppercase text-foreground/70 mb-5">
              gryt run club · v1
            </p>
            <div className="max-h-[320px] overflow-y-auto pr-4 border border-foreground/15 p-5 bg-background/40 flex flex-col gap-4 text-[14px] leading-[1.65] text-foreground/85">
              <p>
                In consideration of being permitted to participate in any activity organized by{" "}
                <strong>gryt run club</strong>, I acknowledge that running and related activity
                involve inherent risks — falls, weather, traffic, trail conditions, and the actions
                of others — and I assume all such risks, known and unknown.
              </p>
              <p>
                I represent that I am physically able to participate and have consulted a physician
                as needed. I <strong>release, waive, and covenant not to sue</strong> the Club, its
                founders, volunteers, members, and any landowner whose property is used, from any
                liability arising out of my participation, to the fullest extent permitted by law.
              </p>
              <p>
                I agree to indemnify the released parties for any loss they incur due to my
                participation. I authorize the Club to seek emergency medical care on my behalf if
                I am unable to do so, and I am responsible for resulting expenses.
              </p>
              <p>
                I grant the Club permission to use photos, video, or audio of me taken during
                activities for promotional purposes, revocable in writing. Runners under 18 are
                welcome: a parent or legal guardian signs the full waiver on their behalf.
              </p>
              <p>
                This agreement is effective from signing through <strong>{ACTIVE_WAIVER.coverageEndLong}</strong>{" "}
                and is governed by the laws of the Commonwealth of Pennsylvania.
              </p>
              <p className="italic text-foreground/70">
                By typing my name as a signature in step 3, I confirm I have read, understood, and
                agreed to this waiver, and that my electronic signature has the same legal effect
                as a handwritten signature.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3 justify-between items-center">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[12px] font-bold tracking-[0.14em] uppercase text-foreground/75 hover:text-foreground"
              >
                ← Cancel
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="active:translate-y-px motion-reduce:active:translate-y-0 text-sm font-bold tracking-[0.1em] uppercase px-6 py-3 bg-blue text-ink hover:bg-foreground hover:text-background transition-colors"
                style={{ fontFamily: "var(--font-body)" }}
              >
                I've read it → Your info
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h3 className="display-condensed text-foreground text-[26px] mb-1">Your info</h3>
            <p className="text-[14px] text-foreground/70 mb-6">
              We use this for the waiver record and to reach you if there's a schedule change.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InlineField label="Full legal name" required>
                <input
                  type="text"
                  maxLength={120}
                  value={form.full_name}
                  onChange={(e) => set("full_name", e.target.value)}
                  className={inlineInputCls}
                  autoComplete="name"
                />
              </InlineField>
              <InlineField label="Email" required>
                <input
                  type="email"
                  maxLength={200}
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  className={inlineInputCls}
                  autoComplete="email"
                />
              </InlineField>
              <InlineField label="Phone (optional)">
                <input
                  type="tel"
                  maxLength={40}
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  className={inlineInputCls}
                  autoComplete="tel"
                />
                <p className="mt-2 text-[13px] leading-[1.5] text-foreground/75">
                  A phone number here is for safety and schedule changes. It is not permission to text you.
                </p>
                <label className="mt-3 flex items-start gap-2 text-[13px] leading-[1.5] text-foreground/80">
                  <input type="checkbox" className="mt-1" />
                  <span>
                    Text me Saturday updates. Optional. Not required to run or sign the waiver. Texting is not on yet, so this box is not saved and does not sign you up. About one message a week if it starts. Reply STOP to cancel. Msg and data rates may apply.{" "}
                    <a href="/terms#sms" className="underline">SMS terms</a>
                    {" "}and{" "}
                    <a href="/privacy#sms" className="underline">privacy</a>.
                  </span>
                </label>
              </InlineField>
              <InlineField label="Date of birth" required>
                <input
                  type="date"
                  max={TODAY_ISO()}
                  value={form.date_of_birth}
                  onChange={(e) => set("date_of_birth", e.target.value)}
                  className={inlineInputCls}
                />
                {isMinor && (
                  <p className="mt-1.5 text-[13px] text-foreground font-semibold">
                    Under 18. A parent or legal guardian signs for them on the{" "}
                    <a href="/waiver" className="underline">
                      full waiver page
                    </a>
                    .
                  </p>
                )}
              </InlineField>
              <InlineField label="Emergency contact" required>
                <input
                  type="text"
                  maxLength={120}
                  value={form.emergency_contact_name}
                  onChange={(e) => set("emergency_contact_name", e.target.value)}
                  className={inlineInputCls}
                />
              </InlineField>
              <InlineField label="Their phone" required>
                <input
                  type="tel"
                  maxLength={40}
                  value={form.emergency_contact_phone}
                  onChange={(e) => set("emergency_contact_phone", e.target.value)}
                  className={inlineInputCls}
                />
              </InlineField>
            </div>
            <div className="mt-6 flex flex-wrap gap-3 justify-between items-center">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-[12px] font-bold tracking-[0.14em] uppercase text-foreground/75 hover:text-foreground"
              >
                ← Back
              </button>
              <button
                type="button"
                disabled={!step2Valid}
                onClick={() => setStep(3)}
                className="active:translate-y-px motion-reduce:active:translate-y-0 text-sm font-bold tracking-[0.1em] uppercase px-6 py-3 bg-blue text-ink hover:bg-foreground hover:text-background transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ fontFamily: "var(--font-body)" }}
              >
                Continue → Sign
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <form onSubmit={onSubmit}>
            <h3 className="display-condensed text-foreground text-[26px] mb-1">Sign</h3>
            <p className="text-[14px] text-foreground/70 mb-6">
              Confirm the three statements and type your full legal name to sign.
            </p>
            <div className="flex flex-col gap-3 mb-6">
              <InlineCheck
                checked={form.agree_release}
                onChange={(v) => set("agree_release", v)}
                label="I have read and agree to the release of liability."
              />
              <InlineCheck
                checked={form.agree_fitness}
                onChange={(v) => set("agree_fitness", v)}
                label="I am physically able to participate and have consulted a physician as needed."
              />
              <InlineCheck
                checked={form.agree_adult}
                onChange={(v) => set("agree_adult", v)}
                label="I am 18 years or older."
              />
            </div>
            <InlineField label="Type your full name to sign" required>
              <input
                type="text"
                maxLength={120}
                value={form.signature_text}
                onChange={(e) => set("signature_text", e.target.value)}
                className={`${inlineInputCls} font-serif italic text-[20px]`}
                placeholder={form.full_name || "Your full legal name"}
                autoComplete="off"
              />
              {form.signature_text.length > 0 && !sigMatches && (
                <p className="mt-1.5 text-[13px] text-foreground font-semibold">
                  Signature must match your full legal name exactly.
                </p>
              )}
            </InlineField>
            <div className="text-[13px] text-foreground/75 mt-4">
              Signing date: <span className="text-foreground">{TODAY_ISO()}</span>
            </div>
            {error && (
              <div className="mt-4 border border-blue bg-blue/10 px-4 py-3 text-[14px] text-foreground">
                {error}
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-3 justify-between items-center">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="text-[12px] font-bold tracking-[0.14em] uppercase text-foreground/75 hover:text-foreground"
              >
                ← Back
              </button>
              <button
                type="submit"
                disabled={
                  submitting ||
                  !sigMatches ||
                  !form.agree_release ||
                  !form.agree_fitness ||
                  !form.agree_adult
                }
                className="active:translate-y-px motion-reduce:active:translate-y-0 text-sm font-bold tracking-[0.1em] uppercase px-7 py-4 bg-blue text-ink hover:bg-foreground hover:text-background transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ fontFamily: "var(--font-body)" }}
              >
                {submitting ? "Signing…" : `Sign the ${ACTIVE_WAIVER.season} waiver`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

const inlineInputCls =
  "w-full bg-background border border-n-500 px-3.5 py-2.5 text-foreground text-base focus:border-ink";

function InlineField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-foreground/70">
        {label}
        {required && <span className="text-foreground"> *</span>}
      </span>
      {children}
    </label>
  );
}

function InlineCheck({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex items-start gap-3 cursor-pointer group">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-4 w-4 accent-blue cursor-pointer"
      />
      <span className="text-[14px] leading-[1.5] text-foreground/85 group-hover:text-foreground">
        {label}
      </span>
    </label>
  );
}

function Landing() {
  useScrollReveal();
  return (
    <main className="bg-background text-foreground">
      <SiteNav stickyBar />
      <Hero />
      <Reveal><RunnerHighlights /></Reveal>
      <Reveal><FirstSaturday /></Reveal>
      <Reveal><FeaturedEvent /></Reveal>
      <Reveal><RSVP /></Reveal>
      <Reveal><SaturdayPlan /></Reveal>
      <div className="border-t border-foreground/10 bg-blue-tint px-5 py-12 sm:px-12 md:py-16 lg:px-24">
        <Reveal>
          <div className="mx-auto max-w-[1180px]">
            <PittsburghCapFeature homepage />
          </div>
        </Reveal>
      </div>
      <Reveal><RunnerReviews /></Reveal>
      <section aria-label="Partner with GRYT" className="border-t border-foreground/15 bg-background px-5 py-10 text-foreground sm:px-12 lg:px-24">
        <p className="mx-auto max-w-[1180px] text-base text-foreground/75">
          Want to help out? <Link to="/partners" hash="become-a-partner" className="font-semibold text-foreground underline underline-offset-4">Partner with GRYT</Link>.
        </p>
      </section>
      <SiteFooter stickyBarSpace />
      <StickyRsvpBar />
    </main>
  );
}
