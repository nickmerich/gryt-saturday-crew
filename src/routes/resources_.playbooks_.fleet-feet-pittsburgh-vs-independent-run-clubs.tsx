import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Link as LinkIcon, Check, Facebook, Linkedin } from "lucide-react";
import { SiteNav, SiteFooter } from "@/components/site/Chrome";
import { ShareButtons } from "@/components/site/ShareButtons";

const SITE = "https://grytrunclub.com";
const URL = `${SITE}/resources/playbooks/fleet-feet-pittsburgh-vs-independent-run-clubs`;
const TITLE =
  "Fleet Feet Pittsburgh PA vs Independent Run Clubs · gryt";
const OG_TITLE =
  "Fleet Feet Pittsburgh Running Group vs Independent Run Clubs: Which Fits You?";
const HEADLINE = "Fleet Feet Pittsburgh PA vs Independent Run Clubs";
const DESCRIPTION =
  "Compare fleet feet pittsburgh pa club runs, paid training, and 3D shoe fitting with independent run clubs. Get a schedule table and a guide to choosing.";
const OG_DESCRIPTION =
  "Free weeknight runs from Bakery Square and Schenley Oval, paid coaching, and 3D foot scans. See how Fleet Feet stacks up against independent run clubs across Pittsburgh.";
const HERO_IMG = "/articles/fleet-feet-pittsburgh-vs-independent-run-clubs.webp";
const HERO_ALT =
  "Runners gathered outside a Fleet Feet store in Pittsburgh before a weeknight group run";
const PUBLISHED = "2026-02-03";
const MODIFIED = "2026-11-28";

const SECTIONS: Array<{ id: string; label: string }> = [
  { id: "offers", label: "What Fleet Feet Pittsburgh PA Offers Besides Its Running Group" },
  { id: "locations", label: "Fleet Feet Locations: East End vs South Hills" },
  { id: "schedules", label: "Weekly Pittsburgh Group Run Schedules at a Glance" },
  { id: "free-vs-paid", label: "Free Social Runs vs Paid Coached Training" },
  { id: "independent", label: "Independent Run Clubs: City of Bridges and GRYT" },
  { id: "fitting", label: "How Shoe Fitting Works and How Long Shoes Last" },
  { id: "choose", label: "How to Choose Between Fleet Feet and an Independent Club" },
  { id: "faqs", label: "FAQs" },
  { id: "conclusion", label: "Conclusion" },
];

const FAQS: Array<{ q: string; a: string }> = [
  {
    q: "Does Fleet Feet charge for shoe fittings?",
    a: "The public information doesn't say. Fleet Feet Pittsburgh pairs 3D foot scanning, gait analysis, and personalized fittings with its free club runs and paid programs, but it doesn't list a fitting fee. Ask the store before you book, and ask the same question about its refund policy for shoes bought after a fitting. Get both answers before you spend anything.",
  },
  {
    q: "How expensive are shoes at Fleet Feet?",
    a: "Fleet Feet doesn't publish shoe prices, and they vary by model. Check prices in store for the models you're considering, and compare them with a second fitter such as Pro Bike+Run.",
  },
  {
    q: "How long do running shoes last before you replace them?",
    a: "Standard guidelines put the typical lifespan of running shoes at 500 to 800 kilometres, or roughly 310 to 500 miles. Heavier runners and rough surfaces wear shoes faster. If the midsole feels flat or new aches show up, replace them even if the mileage says you have room left.",
  },
  {
    q: "Do I need to buy shoes from Fleet Feet to join its run club?",
    a: "No. The free club runs and the store's fitting service are separate offers. Fleet Feet's club runs are free when you join with code FREECLUB, and you can run with the group in shoes you already own. Confirm the current details on its Run With Us page before your first run.",
  },
  {
    q: "Is there a free run club near McMurray or Peters Township?",
    a: "Yes. GRYT Run Club meets every Saturday at 7 AM on the Montour/Peters Trail in McMurray. It has no fees, no membership, and no sponsor. City of Bridges Run Club also runs South Hills group runs at rotating spots, and Canonsburg Run Club is another nearby option. Confirm times with each organizer.",
  },
  {
    q: "Can beginners or walkers join these groups?",
    a: "Yes. GRYT Run Club welcomes walkers, joggers, and runners, and nobody gets dropped. Fleet Feet's Sunday long run lists team leads at a range of paces down to walk/jog intervals, plus a walking division. Paid No Boundaries programs are built for people new to running or walking. Childcare and stroller-friendly routes aren't confirmed for any of these clubs, so ask each organizer.",
  },
];

const SCHEDULE: Array<[string, string, string, string]> = [
  [
    "Monday",
    "Fleet Feet recovery run",
    "6:30 PM",
    "Bakery Square"
  ],
  [
    "Monday",
    "Canonsburg Run Club",
    "Evening",
    "Canonsburg"
  ],
  [
    "Wednesday",
    "Fleet Feet track club",
    "6:30 PM",
    "Schenley Oval"
  ],
  [
    "Thursday",
    "Fleet Feet East End pub run",
    "6:30 PM",
    "Bakery Square"
  ],
  [
    "Thursday",
    "City of Bridges Run Club",
    "Evening",
    "Rotating South Hills spots"
  ],
  [
    "Saturday",
    "GRYT Run Club",
    "7:00 AM",
    "Montour/Peters Trail, McMurray"
  ],
  [
    "Sunday",
    "Fleet Feet long run",
    "7:30 AM",
    "Rotating locations"
  ]
];

export const Route = createFileRoute(
  "/resources_/playbooks_/fleet-feet-pittsburgh-vs-independent-run-clubs",
)({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      {
        name: "keywords",
        content:
          "Fleet Feet Pittsburgh, Fleet Feet running group, independent run club Pittsburgh, GRYT Run Club, South Hills running club, McMurray running club, Montour Trail run club, Peters Township run club, free running club Pittsburgh, Saturday morning run Pittsburgh",
      },
      { property: "og:title", content: OG_TITLE },
      { property: "og:description", content: OG_DESCRIPTION },
      { property: "og:type", content: "article" },
      { property: "og:url", content: URL },
      { property: "og:site_name", content: "gryt run club" },
      { property: "og:image", content: `${SITE}${HERO_IMG}` },
            { property: "article:published_time", content: PUBLISHED },
      { property: "article:modified_time", content: MODIFIED },
      { property: "article:author", content: "Nick Merich" },
      { property: "article:section", content: "Community" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: OG_TITLE },
      { name: "twitter:description", content: OG_DESCRIPTION },
      { name: "twitter:image", content: `${SITE}${HERO_IMG}` },
    ],
    links: [{ rel: "canonical", href: URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Article",
          headline: HEADLINE,
          description: DESCRIPTION,
          datePublished: PUBLISHED,
          dateModified: MODIFIED,
          author: { "@type": "Person", name: "Nick Merich" },
          publisher: {
            "@type": "Organization",
            name: "gryt run club",
            url: SITE,
          },
          mainEntityOfPage: URL,
          image: `${SITE}${HERO_IMG}`,
          about: ["Fleet Feet Pittsburgh", "GRYT Run Club", "Pittsburgh running"],
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Resources", item: `${SITE}/resources` },
            { "@type": "ListItem", position: 2, name: "Playbooks", item: `${SITE}/resources/playbooks` },
            {
              "@type": "ListItem",
              position: 3,
              name: HEADLINE,
              item: URL,
            },
          ],
        }),
      },
    ],
  }),
  component: ArticlePage,
});

function ArticlePage() {
  return (
    <main className="bg-background text-foreground">
      <SiteNav />
      <article className="px-6 sm:px-12 lg:px-24 py-14 md:py-20 border-b border-foreground/15">
        <div className="max-w-[760px] mx-auto">
          <Link
            to="/resources/playbooks"
            className="eyebrow text-foreground hover:text-foreground transition-colors"
          >
            ← All playbooks
          </Link>
          <p className="eyebrow text-foreground mt-8 mb-5">COMMUNITY · 9 MIN READ</p>
          <h1 className="display-condensed uppercase text-[clamp(40px,7vw,96px)] leading-[0.95]">
            {HEADLINE}
          </h1>
          <p className="mt-7 text-foreground/75 text-lg md:text-xl leading-[1.55]">
            {DESCRIPTION}
          </p>

          <figure className="mt-8">
            <img
              src={HERO_IMG}
              alt={HERO_ALT}
              className="w-full h-auto border border-foreground/15"
              loading="eager"
            />
          </figure>

          <ShareBar className="mt-8" />

          <nav
            aria-label="Table of contents"
            className="mt-10 border border-foreground/15 p-5"
          >
            <p className="eyebrow text-foreground/70 mb-3">In this playbook</p>
            <ul className="flex flex-col gap-2">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="text-foreground/80 hover:text-foreground/70 transition-colors text-[15px]"
                  >
                    → {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-12 space-y-5 text-foreground/85 text-[16px] md:text-[17px] leading-[1.7]">
            <p>Fleet Feet Pittsburgh PA runs free weeknight club runs from Bakery Square and Schenley Oval in the East End, a Sunday long run, paid training programs, and 3D foot scanning in its stores. If you live south of the city, the question is different: do you make the drive, or join a group closer to home?</p>
            <p>This comparison splits Fleet Feet by location, separates free social runs from paid coaching and shoe fitting, and sets it next to the independent options. You get a schedule table, one section per option, and a guide to choosing. Many runners end up doing both.</p>
            <h2 id="offers" className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">What Does Fleet Feet Pittsburgh PA Offer Besides Its Running Group?</h2>
            <p>Fleet Feet Pittsburgh is a running store that also runs a club. The store pairs 3D foot scanning, gait analysis, and personalized shoe fittings with free social runs and paid training programs. Those are three separate things, and you can use any one without the others.</p>
            <p>The fitting follows a simple pattern. A staff member asks about your activities and shoe preferences. You complete a 3D foot scan using specialized outfitting technology. Then you test the recommended footwear, socks, or insoles based on the scan results. The scan gives the fitter a shape to work from, so you aren't guessing between ten boxes on a wall.</p>
            <p>Two things the public information doesn't settle: whether Fleet Feet charges for a fitting, and what its refund policy covers on shoes bought after one. Confirm both in the store before you buy. Don't assume either way.</p>
            <p>Fleet Feet doesn't publish a price list for its fitting service, and shoe costs vary by brand and model. Ask for the range you're shopping in before you sit down.</p>
            <p>One more point: you don't need to buy shoes to run with the club. The free club runs and the store are separate offers.</p>
            <h2 id="locations" className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">Fleet Feet Locations: East End vs South Hills Running Groups</h2>
            <p>Fleet Feet's club runs are anchored to the East End, and its South Hills store doesn't host a weekly run. The two locations do different jobs.</p>
            <p><strong className="text-foreground">East End: Bakery Square and Schenley Oval.</strong> The weeknight runs start here. Monday recovery runs and Thursday East End pub runs leave from the Fleet Feet Bakery Square store. Wednesday track club meets at Schenley Oval. If you live in Squirrel Hill, Shadyside, or Point Breeze, this is your hub. Anyone searching for the Fleet Feet Pittsburgh run club will find most of its weekly programming here.</p>
            <p><strong className="text-foreground">South Hills: N. Highland Road.</strong> Fleet Feet has a store here and uses it for some events, including the Sunday long run on November 15, 2026. As of November 10, 2026, though, its Run With Us page didn't list a weekly South Hills run. Don't plan around one until Fleet Feet adds it to its calendar.</p>
            <p><strong className="text-foreground">McMurray and Peters Township.</strong> From here, the East End runs mean a 30 to 45 minute drive each way. That's a lot to ask for a 6:30 PM weeknight run with kids at home. A Saturday morning group on your own trail removes the drive entirely.</p>
            <p>Fleet Feet lists its current club schedule on its <a href="https://www.fleetfeet.com/s/pittsburgh/training" target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-4">Run With Us</a> page. Check it before you go, since the times can change.</p>
            <h2 id="schedules" className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">Weekly Pittsburgh Group Run Schedules at a Glance</h2>
            <p>Pittsburgh has a free group run most days of the week if you're willing to move around. This table lays out what's listed for each day.</p>
            <div className="overflow-x-auto -mx-2">
              <table className="w-full text-[14px] md:text-[15px] border-collapse">
                <thead>
                  <tr className="border-b border-foreground/25">
                    <th className="text-left py-2 px-2 font-bold">Day</th>
                    <th className="text-left py-2 px-2 font-bold">Group</th>
                    <th className="text-left py-2 px-2 font-bold">Time</th>
                    <th className="text-left py-2 px-2 font-bold">Where</th>
                  </tr>
                </thead>
                <tbody className="text-foreground/85">
                  {SCHEDULE.map(([d, g, t, w], i) => (
                    <tr key={i} className="border-b border-foreground/10 align-top">
                      <td className="py-2 px-2 font-semibold text-foreground">{d}</td>
                      <td className="py-2 px-2">{g}</td>
                      <td className="py-2 px-2">{t}</td>
                      <td className="py-2 px-2">{w}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>Fleet Feet has said an updated run club schedule is coming, so confirm times on its <a href="https://www.fleetfeet.com/s/pittsburgh/news" target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-4">news</a> page or calendar before you head out. I haven't listed exact start times for City of Bridges or Canonsburg because those aren't confirmed here. Check with each club.</p>
            <p>Not every group works the same way. City of Bridges Run Club is a volunteer-led nonprofit with an optional annual membership that includes race discounts and a shirt. Its locations rotate, so you check the weekly schedule. Steel City Road Runners, another local option, asks for an annual donation to a local youth fitness program as its membership requirement. GRYT has no membership at all. You show up.</p>
            <h2 id="free-vs-paid" className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">Free Social Runs vs Paid Coached Training Programs</h2>
            <p>A free club run is social. A paid training program is performance-focused. Fleet Feet Pittsburgh offers both, and they serve different runners.</p>
            <p>The free club runs are open to anyone who joins with code FREECLUB. You show up, run a route with a group, and go home. Nobody hands you a plan or tracks your splits. The point is a standing appointment and people who notice when you're missing.</p>
            <p>The paid programs add a coach, a schedule built around a race, and a group training for the same date. Fleet Feet's <a href="https://www.finalsurge.com/coach/fleetfeetpittsburgh/training/programs" target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-4">2026 program list</a> included No Boundaries programs, Pittsburgh Marathon and Half Marathon training, a Winter Warriors session, and longer half and full marathon programs. Prices change by season, so confirm the current figure before you sign up.</p>
            <p>Here's how to sort yourself:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li><strong className="text-foreground">Pick a free club run</strong> if you want company, a weekly habit, and no pressure on pace.</li>
              <li><strong className="text-foreground">Pick a paid program</strong> if you have a race date, want a written plan, and want a coach to answer questions.</li>
              <li><strong className="text-foreground">Pick both</strong> if you want a plan during the week and a social run on the weekend.</li>
            </ul>
            <p>Most runners don't need a coach to start. They need to show up three weeks in a row. If that's you, a free group does the job. If you keep stalling on race prep or keep getting hurt, a coached program earns its cost. Identity beats motivation either way, and the group you stick with is the right one.</p>
            <h2 id="independent" className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">Independent Run Clubs in Pittsburgh: City of Bridges and GRYT Run Club</h2>
            <p>Independent clubs have no retail sponsor and no paid programs attached. They're built around a time, a place, and a crew. Two serve the South Hills.</p>
            <p><strong className="text-foreground">City of Bridges Run Club (CBRC)</strong> is a volunteer-led nonprofit that runs group runs across multiple Pittsburgh locations, with RRCA-certified coaches. Its locations rotate, so you check the weekly schedule before you head out. An optional annual membership includes race discounts and a shirt. Running with the group doesn't require it. That rotation is the tradeoff: you get variety and coaching, but you can't count on the same trailhead every week.</p>
            <p><strong className="text-foreground">GRYT Run Club</strong> goes the other way. <a href="https://grytrunclub.com/" target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-4">GRYT Run Club</a> is a free, in-person running group that meets every Saturday at 7 AM on the Montour/Peters Trail in McMurray, PA. You cover about four miles, flat, out and back. Walkers, joggers, and runners all go at their own pace. Nobody gets dropped. Afterward, people stand in the parking lot with coffee. The run is the excuse. The community happens after.</p>
            <p>Laura and Nick Merich founded GRYT. They have 27 combined marathon finishes, and they built the club because the South Hills lacked a consistent, free, trail-based group. Pick one location. Pick one time. Never move either. That rule is the whole design.</p>
            <p>The format matters for the same reason the Saturday slot does. Most people with kids or full calendars can't count on a 6:30 PM weeknight run. At 7 AM the house is quiet, and you're home by 9 with the run done.</p>
            <p>Running clubs keep growing. Strava data reported a 59% increase in running club participation globally during 2024, from a sample of 135 million. More options means more reason to choose on logistics, not hype.</p>
            <p>One honest gap: we haven't confirmed childcare or stroller-friendly routes for GRYT or the other clubs listed here. If you're running with a young child, ask each organizer before you show up.</p>
            <h2 id="fitting" className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">How Shoe Fitting Works and How Long Running Shoes Last</h2>
            <p>A good fitting takes about twenty minutes and ends with you running in the shoe, not reading a spec sheet. At Fleet Feet, it follows three steps:</p>
            <ol className="list-decimal pl-6 space-y-1">
              <li>Discuss your activities and shoe preferences with a staff member.</li>
              <li>Complete a 3D foot scan using specialized outfitting technology.</li>
              <li>Test the recommended footwear, socks, or insoles based on the scan results.</li>
            </ol>
            <p>Pro Bike+Run takes a different route. Its fitting is a six-step process that includes gait observation and video analysis at multiple Pittsburgh locations. Bring your current shoes, since staff can read wear patterns on the soles. Fleet Feet leans on the 3D scan. Pro Bike+Run leans on watching you move. Neither is wrong; they're two ways to reach the same fit.</p>
            <p>Confirm any fitting charge and whether appointments are required before you go.</p>
            <p>Shoes also wear out. Standard guidelines put the typical lifespan of running footwear at 500 to 800 kilometres, or roughly 310 to 500 miles. That's a range, not a deadline. Heavier runners and rough surfaces wear shoes faster. When the midsole feels flat or you pick up new aches, you've likely passed it.</p>
            <p>The market around all this is large. The worldwide market for running shoes was valued at $15.44 billion in 2022, and Brooks led the US adult performance running category that year with a 22% share. A big category doesn't make any one shoe right for you. The scan and the test run do.</p>
            <h2 id="choose" className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">How to Choose Between Fleet Feet and an Independent Run Club</h2>
            <p>Choose by location and schedule first. Pace and budget come second.</p>
            <ul className="list-disc pl-6 space-y-1">
              <li><strong className="text-foreground">East End, weeknights:</strong> Fleet Feet's Monday, Wednesday, and Thursday runs fit, and the Sunday long run adds a weekend option.</li>
              <li><strong className="text-foreground">McMurray, Peters Township, Saturday mornings:</strong> GRYT Run Club saves you the 30 to 45 minute drive. It's free, always.</li>
              <li><strong className="text-foreground">Race on the calendar:</strong> a paid coached program gives you a plan. A free group gives you company.</li>
              <li><strong className="text-foreground">Starting over:</strong> both routes work. Our guide on <Link to="/resources/articles/$slug" params={{ slug: "start-running-again-after-a-long-break" }} className="text-foreground underline underline-offset-4">how to start running again after a long break</Link> covers the first weeks.</li>
            </ul>
            <p>You can combine them. Fleet Feet has hosted GRYT at its South Hills store for an easy three-mile run.</p>
            <p>To join GRYT, RSVP on the club's website and sign the digital liability waiver. Then arrive at the Valley Brook Road trailhead 10 minutes before the 7 AM start.</p>
            <p>Prices and plan limits verified as of November 2026.</p>
            <h2 id="faqs" className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">FAQs</h2>
            <div className="space-y-6">
              {FAQS.map((f) => (
                <div key={f.q}>
                  <h3 className="font-bold text-foreground">{f.q}</h3>
                  <p className="mt-2 text-foreground/80">{f.a}</p>
                </div>
              ))}
            </div>
            <h2 id="conclusion" className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">Conclusion</h2>
            <p>If you live in the East End and want several runs a week, start with Fleet Feet. If you live in McMurray, Peters Township, or anywhere in the South Hills and Saturday at 7 AM is your window, start with GRYT. Add a coached program only if you have a race date and want a written plan.</p>
            <p>Before you go, check Fleet Feet's calendar for current times, and ask about fitting fees and returns if you plan to buy shoes. Then pick one group and one day and show up three weeks in a row.</p>
          </div>

          <ShareBar className="mt-12" label="Share this playbook" />

          <div className="mt-12 flex flex-wrap gap-4">
            <Link to="/" hash="join" className="btn-primary">
              RSVP This Saturday →
            </Link>
            <Link
              to="/resources/playbooks"
              className="inline-flex items-center px-6 py-3 text-sm font-bold uppercase tracking-[0.12em] border border-foreground/40 text-foreground hover:border-blue hover:text-foreground/70 transition-colors"
            >
              Back to Playbooks
            </Link>
          </div>
        </div>
        <ShareButtons url={URL} title={OG_TITLE} />
      </article>
      <SiteFooter />
    </main>
  );
}

function ShareBar({
  className = "",
  label = "Share",
}: {
  className?: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);
  // Bump SHARE_VERSION when og:image / title / description change to force
  // X, Facebook, and LinkedIn to re-scrape instead of serving a cached preview.
  const SHARE_VERSION = "2026-11-28";
  const UTM_CAMPAIGN = "fleet-feet-vs-independent";

  function withUtm(medium: string) {
    const params = new URLSearchParams({
      v: SHARE_VERSION,
      utm_source: medium === "copy" ? "copy" : medium,
      utm_medium: medium === "copy" ? "copy-link" : "social",
      utm_campaign: UTM_CAMPAIGN,
      utm_content: "playbook-share-bar",
    });
    return `${URL}?${params.toString()}`;
  }

  const copyUrl = withUtm("copy");
  const xUrl = withUtm("twitter");
  const fbUrl = withUtm("facebook");
  const liUrl = withUtm("linkedin");

  const xHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    TITLE,
  )}&url=${encodeURIComponent(xUrl)}`;
  const fbHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    fbUrl,
  )}`;
  const liHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    liUrl,
  )}`;

  async function onCopy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(copyUrl);
      } else {
        const el = document.createElement("textarea");
        el.value = copyUrl;

        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  const btn =
    "inline-flex items-center gap-2 px-3.5 py-2 text-[12px] font-bold uppercase tracking-[0.12em] border border-foreground/30 text-foreground hover:border-blue hover:text-foreground/70 transition-colors";

  return (
    <div className={className} aria-label={label}>
      <p className="eyebrow text-foreground/70 mb-3">{label}</p>
      <div className="flex flex-wrap gap-2.5">
        <button type="button" onClick={onCopy} className={btn} aria-live="polite">
          {copied ? (
            <>
              <Check size={14} aria-hidden="true" /> Copied
            </>
          ) : (
            <>
              <LinkIcon size={14} aria-hidden="true" /> Copy link
            </>
          )}
        </button>
        <a href={xHref} target="_blank" rel="noopener noreferrer" className={btn} aria-label="Share on X">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M18.244 2H21l-6.51 7.44L22 22h-6.83l-4.77-6.23L4.8 22H2l6.96-7.95L2 2h6.91l4.33 5.73L18.24 2Zm-1.197 18h1.671L7.05 4h-1.79l11.787 16Z" />
          </svg>
          X
        </a>
        <a href={fbHref} target="_blank" rel="noopener noreferrer" className={btn} aria-label="Share on Facebook">
          <Facebook size={14} aria-hidden="true" /> Facebook
        </a>
        <a href={liHref} target="_blank" rel="noopener noreferrer" className={btn} aria-label="Share on LinkedIn">
          <Linkedin size={14} aria-hidden="true" /> LinkedIn
        </a>
      </div>
    </div>
  );
}
