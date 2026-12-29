import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Link as LinkIcon, Check, Facebook, Linkedin } from "lucide-react";
import { SiteNav, SiteFooter } from "@/components/site/Chrome";
import { ShareButtons } from "@/components/site/ShareButtons";
import ogImage from "@/assets/og-playbooks.jpg";
import heroImg from "@/assets/gryt-vs-yinz-run-club.webp";

const SITE = "https://grytrunclub.com";
const URL = `${SITE}/resources/playbooks/gryt-vs-yinz-run-club`;
const TITLE =
  "GRYT vs Yinz Run Club: Which Pittsburgh Run Club Is Right for You? · gryt run club";
const HEADLINE =
  "GRYT vs Yinz Run Club: Which Pittsburgh Run Club Is Right for You?";
const DESCRIPTION =
  "Compare yinz run club pittsburgh with GRYT: schedules, locations, cost, and pace. See which free group fits your week and where to start running.";
const OG_DESCRIPTION =
  "Yinz Run Club meets Wednesday evenings in city neighborhoods, while GRYT runs Saturday 7 AM in McMurray. See schedules, costs, and formats for five Pittsburgh clubs.";
const HERO_ALT =
  "Runners gather at a Pittsburgh trailhead on a Saturday morning, comparing local run clubs";
const PUBLISHED = "2026-01-27";
const MODIFIED = "2026-12-18";

const SECTIONS: Array<{ id: string; label: string }> = [
  { id: "at-a-glance", label: "Yinz vs GRYT vs Other Clubs at a Glance" },
  { id: "what-yinz-is", label: "What Is Yinz Run Club?" },
  { id: "where-gryt-meets", label: "Where Does GRYT Meet?" },
  { id: "rotating-vs-fixed", label: "Rotating Locations vs a Fixed Trail" },
  { id: "weekend-clubs", label: "Which Clubs Meet on the Weekend?" },
  { id: "free", label: "Are Yinz and GRYT Really Free?" },
  { id: "beginner-friendly", label: "Is Yinz Beginner-Friendly?" },
  { id: "how-to-choose", label: "How to Choose a Club" },
  { id: "faqs", label: "FAQs" },
  { id: "conclusion", label: "Conclusion" },
];

const GLANCE: Array<string[]> = [
  ["Yinz Run Club", "Rotating city neighborhoods and local parks", "Wednesday evenings, plus biweekly Saturday trail sessions", "Free, volunteer-run", "1 and 3 mile routes, no-drop with sweepers"],
  ["GRYT Run Club", "Montour/Peters Trail, McMurray", "Every Saturday, 7 AM", "Free, always", "About 4 miles out and back, coffee after"],
  ["City of Bridges Run Club", "Various Pittsburgh locations", "Monday through Thursday evenings and Saturday mornings", "Free to run; optional paid membership", "Volunteer-led, certified coaches"],
  ["People Who Run Downtown", "Different bar or restaurant each week", "Tuesday evenings", "No registration or fees", "4 and 6 mile maps, dining after"],
  ["Fleet Feet Running Club", "Bakery Square and South Hills", "Five days a week", "Pricing not listed; coached programs cost extra", "Recovery runs, pub runs, track workouts"],
];

const WEEKEND: Array<string[]> = [
  ["GRYT Run Club", "Every Saturday, 7 AM", "None"],
  ["Yinz Run Club", "Every other Saturday (confirm start time)", "Wednesday evening"],
  ["City of Bridges Run Club", "Saturday mornings", "Monday through Thursday evenings"],
  ["People Who Run Downtown", "None listed", "Tuesday evening"],
  ["Fleet Feet Running Club", "Not listed", "Weekly sessions"],
];

const FAQS: Array<{ q: string; a: string }> = [
  {
    q: "Is Yinz Run Club beginner-friendly?",
    a: "Yes. Yinz runs no-drop with sweepers at the back of each pace group, and offers 1 mile and 3 mile routes on Wednesdays. It is open to strollers, dogs, and all experience levels. You need a signed annual waiver before you take part. There is no pace requirement, so first-timers can walk part of it.",
  },
  {
    q: "Which Pittsburgh run clubs meet on the weekends?",
    a: "GRYT meets every Saturday at 7 AM on the Montour/Peters Trail in McMurray. Yinz holds trail sessions every other Saturday in rotating parks, and its site lists two different start times, so confirm before going. City of Bridges also lists Saturday mornings among its group runs.",
  },
  {
    q: "Where does GRYT Run Club meet in the South Hills?",
    a: "GRYT meets at the Montour/Peters Trail in McMurray, PA, every Saturday at 7 AM. The run covers about 4 miles out and back on a flat trail. Afterward, people gather in the parking lot for coffee. It is the same spot every week, so there is nothing to look up.",
  },
  {
    q: "Are there any fees for Yinz Run Club or City of Bridges Run Club?",
    a: "Yinz is described as free and volunteer-run. City of Bridges is an all-volunteer nonprofit that offers an optional membership to support its operations. Neither lists detailed pricing publicly, so check each club's page for current details before you join.",
  },
  {
    q: "Do I need to be fast to join GRYT?",
    a: "No. Walkers, joggers, and runners all show up, and no one gets dropped. There is no pace requirement. For your first run, arrive ten minutes early. A founder or regular will introduce you before the run starts.",
  },
  {
    q: "What happens after the run at GRYT?",
    a: "Coffee in the parking lot, every week. No agenda, no pitch. People stay as long as they want, then go on with their Saturday. The run is the excuse. The community happens after.",
  },
];

export const Route = createFileRoute(
  "/resources_/playbooks_/gryt-vs-yinz-run-club",
)({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      {
        name: "keywords",
        content:
          "Yinz Run Club, yinz run club pittsburgh, GRYT Run Club, Pittsburgh run club comparison, South Hills running club, McMurray running club, Montour Trail run club, free running club Pittsburgh, Saturday morning run Pittsburgh",
      },
      { property: "og:title", content: HEADLINE },
      { property: "og:description", content: OG_DESCRIPTION },
      { property: "og:type", content: "article" },
      { property: "og:url", content: URL },
      { property: "og:site_name", content: "gryt run club" },
      { property: "og:image", content: `${SITE}${ogImage}` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "article:published_time", content: PUBLISHED },
      { property: "article:modified_time", content: MODIFIED },
      { property: "article:author", content: "Nick Merich" },
      { property: "article:section", content: "Community" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: HEADLINE },
      { name: "twitter:description", content: OG_DESCRIPTION },
      { name: "twitter:image", content: `${SITE}${ogImage}` },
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
          image: `${SITE}${ogImage}`,
          about: ["Yinz Run Club", "GRYT Run Club", "Pittsburgh running"],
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
            { "@type": "ListItem", position: 3, name: "GRYT vs Yinz Run Club", item: URL },
          ],
        }),
      },
    ],
  }),
  component: ArticlePage,
});

const TH = "p-3 font-bold uppercase tracking-[0.1em] text-[11px]";

function DataTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto border border-foreground/15">
      <table className="w-full text-left text-[14px] md:text-[15px] min-w-[640px]">
        <thead>
          <tr className="border-b border-foreground/15 text-foreground">
            {head.map((h) => (
              <th key={h} className={TH}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="border-b border-foreground/10">
              {r.map((c, i) => (
                <td key={i} className={i === 0 ? "p-3 text-foreground font-bold" : "p-3"}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const A = "text-foreground underline underline-offset-4";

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
          <p className="eyebrow text-foreground mt-8 mb-5">COMMUNITY · 8 MIN READ</p>
          <h1 className="display-condensed uppercase text-[clamp(40px,7vw,96px)] leading-[0.95]">
            {HEADLINE}
          </h1>
          <p className="mt-4 text-foreground/70 text-sm">Updated December 18, 2026</p>
          <p className="mt-7 text-foreground/75 text-lg md:text-xl leading-[1.55]">
            {DESCRIPTION}
          </p>

          <figure className="mt-10 border border-foreground/15">
            <img
              src={heroImg}
              alt={HERO_ALT}
              className="w-full h-auto"
              loading="eager"
              decoding="async"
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
            <p>Choose Yinz Run Club, the Pittsburgh group that runs Wednesday evenings, if you live near the city and want a large, rotating social scene. Choose GRYT if you live in the South Hills and want the same Saturday 7 AM trail run every week with a small, consistent crew. Both are free, and both welcome walkers.</p>
            <p>If you searched "yinz run club pittsburgh," you probably already like the idea: a free group, no pressure, people to run with. The real question is which one fits your week. Yinz runs mostly in city neighborhoods on weeknights, while GRYT is a South Hills group that meets on Saturday mornings. Here is how they compare, and where other Pittsburgh clubs fit.</p>

            <h2 id="at-a-glance" className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">Yinz Run Club vs GRYT vs Other Run Clubs in Pittsburgh at a Glance</h2>
            <p>Yinz and GRYT are both free and both welcoming. They differ most on place and timing. Yinz moves around the city, and GRYT stays at one trailhead in McMurray. The table below sets them beside three other Pittsburgh groups.</p>
            <DataTable head={["Club", "Location", "Day and time", "Cost", "Format"]} rows={GLANCE} />
            <p>One flag on Yinz: its own site lists the Saturday trail start as 9:00 AM on one page and 10:00 AM on another. Confirm the time before you drive anywhere.</p>

            <h2 id="what-yinz-is" className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">What Is Yinz Run Club, and How Does Membership Work?</h2>
            <p>Yinz Run Club is a free, volunteer-run group that hosts neighborhood street runs on Wednesday evenings and trail sessions in local parks every other Saturday. There is no paid membership to buy. The club asks you to sign an annual waiver before you take part.</p>
            <p>Wednesday routes come in 1 and 3 mile versions. The club runs no-drop, with sweepers at the back of each pace group, and it is open to strollers, dogs, and all experience levels. If you want a big, energetic crowd and a different neighborhood each week, that is the draw.</p>
            <p>The limit is geography. Yinz is a city club. If you live in McMurray, Peters Township, Upper St. Clair, or Bethel Park, a Wednesday evening run in the city means traffic, a rushed arrival, and a late night. The Saturday trail runs rotate between parks and happen only every other week, so they can't anchor your weekly routine. The two Saturday times on the Yinz site are one more reason to check first.</p>
            <p>That is not a knock on Yinz. It is just where and when they run.</p>

            <h2 id="where-gryt-meets" className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">Where Does GRYT Run Club Meet in the South Hills?</h2>
            <p><Link to="/" className={A}>GRYT</Link> meets every Saturday at 7 AM at the Montour/Peters Trail in McMurray. The route is about 4 miles out and back on a flat trail that works for beginners. Walkers, joggers, and runners all show up. Nobody gets left behind.</p>
            <p>Afterward, people hang out in the parking lot with coffee. No agenda, no pitch, no bar tab. You are done by about 8:15, and the rest of Saturday is yours.</p>
            <p>Laura and Nick Merich founded GRYT and have 27 marathon finishes between them. On a typical Saturday, 7 to 15 people show up, and the Strava club has 33 members. It is a small crew, and that is the point. By your third Saturday, someone will ask how your last race went.</p>
            <p>If you want the full picture of a first visit, read <Link to="/resources/playbooks/saturday-runs-what-to-expect" className={A}>what to expect at a Saturday run</Link>.</p>

            <h2 id="rotating-vs-fixed" className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">Rotating Locations vs a Fixed Trail: Which Works Better?</h2>
            <p>A rotating route keeps things fresh. A fixed trail makes showing up automatic. Which one wins depends on whether you want variety or a habit.</p>
            <p>Yinz rotates through city neighborhoods and parks. You get new streets and new shops to explore, and the club spreads across Pittsburgh. The tradeoff: you check the location each week, and for South Hills runners the drive into city neighborhoods can take about 25 to 30 minutes before parking.</p>
            <p>GRYT picks one location and one time and never moves either. For runners in McMurray, Peters Township, Upper St. Clair, and Bethel Park, the trailhead is close. You stop deciding whether to go and just go. Consistency beats everything else, and a fixed spot is the simplest way to build it.</p>
            <p>If you like exploring, rotation is a feature. If you have struggled to stick with running, a standing appointment usually works better.</p>

            <h2 id="weekend-clubs" className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">Which Pittsburgh Run Clubs Meet on the Weekend, and When?</h2>
            <p>GRYT is the only club here that runs every Saturday at the same hour. Yinz offers Saturday trail runs, but only every other week. City of Bridges lists Saturday mornings among its group runs.</p>
            <DataTable head={["Club", "Weekend run", "Weeknight run"]} rows={WEEKEND} />
            <p>A Wednesday 6:30 PM start works if your schedule is flexible. For parents it is often the hardest hour of the day: dinner, homework, bedtime. A 7 AM Saturday run happens before the kids are up. You run four miles, drink coffee with people you like, and get home before 9.</p>
            <p>For more options south of the city, see <Link to="/resources/playbooks/best-free-run-clubs-south-hills-2026" className={A}>free run clubs in the South Hills</Link>. You can also browse the full set of guides in <Link to="/resources/playbooks" className={A}>All playbooks</Link>.</p>

            <h2 id="free" className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">Are Yinz Run Club and GRYT Really Free?</h2>
            <p>Yes, both Yinz Run Club and GRYT are free to join. GRYT is free, always, with no membership fees, pricing tiers, or paid plans of any kind. Yinz is described as a free, volunteer-run club.</p>
            <p>Other clubs vary. City of Bridges is an all-volunteer nonprofit that offers an optional membership to support its work. People Who Run Downtown asks for no registration or fees. Fleet Feet's running club offers coached marathon training for an additional fee. Pricing for these groups is not publicly listed in detail, so check each club's own page before you commit.</p>
            <p>The real costs at a free club are small: good shoes, maybe a coffee, maybe food or drinks at a post-run stop. At GRYT, the coffee in the parking lot is the whole post-run plan.</p>

            <h2 id="beginner-friendly" className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">Is Yinz Run Club Beginner-Friendly? No-Drop Policies and Walker-Friendly Routes</h2>
            <p>Yes, Yinz Run Club is beginner-friendly, and so is GRYT. Both clubs are built for newcomers and both run no-drop. Here is how each handles it:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Yinz:</strong> No-drop policy with sweepers at the back of each pace group, and short 1 mile and 3 mile options.</li>
              <li><strong>GRYT:</strong> A flat, out-and-back trail where walkers, joggers, and runners share the same route and nobody gets left behind.</li>
              <li><strong>Pace:</strong> Neither club sets a speed requirement.</li>
              <li><strong>Coming alone:</strong> Most people arrive solo the first time at either one.</li>
            </ul>
            <p>Running with a club is common. Strava data cited by Mindbody shows participation in running clubs grew 59% throughout 2024. You will not be the only newcomer.</p>
            <p>Both clubs are also a social scene. If you are single and want to meet people, a weekly run is a low-pressure way to do it.</p>

            <h2 id="how-to-choose" className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">How to Choose Between Yinz Run Club, GRYT, and Other Pittsburgh Run Clubs</h2>
            <p>Match the club to your week and your zip code. Start with where you live, then pick when you can show up.</p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>You live in or near the city and can run Wednesday evenings:</strong> Yinz.</li>
              <li><strong>You live in the South Hills and want Saturday mornings:</strong> GRYT.</li>
              <li><strong>You want a social run built around a bar or restaurant on Tuesday:</strong> People Who Run Downtown.</li>
              <li><strong>You want structured, coached training:</strong> City of Bridges or Fleet Feet.</li>
              <li><strong>You want a big crowd and rotating scenery:</strong> Yinz.</li>
              <li><strong>You want to know everyone's name:</strong> GRYT.</li>
            </ul>
            <p>You can also run with both. Yinz and GRYT do not compete for the same time slot. Run Saturday morning with GRYT, and drop into a Wednesday city run when you want a bigger scene. For a wider look at your options, see <Link to="/resources/playbooks/best-free-running-clubs-pittsburgh-2026" className={A}>the best free running clubs in Pittsburgh</Link>.</p>
            <p>Pick the one you will actually show up to. Identity beats motivation.</p>
            <p className="text-foreground/70 text-sm">Prices and plan limits verified as of December 2026.</p>

            <h2 id="faqs" className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">FAQs</h2>
            <div className="space-y-6">
              {FAQS.map((f) => (
                <div key={f.q}>
                  <h3 className="text-xl font-bold text-foreground">{f.q}</h3>
                  <p className="mt-2 text-foreground/80">{f.a}</p>
                </div>
              ))}
            </div>

            <h2 id="conclusion" className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">Conclusion</h2>
            <p>If you live in the South Hills and Saturday morning is when you can show up, GRYT is the closer, steadier fit. If you live near the city and want a big Wednesday scene, Yinz is a strong pick. You can always try both.</p>
            <p>For your first run, pick the club that matches your zip code and your calendar, then go once before you decide. Most people come alone the first time. So did everyone else.</p>
            <p>
              RSVP for this Saturday at{" "}
              <Link to="/" className="text-foreground underline underline-offset-4">
                grytrunclub.com
              </Link>
              .
            </p>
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
        <ShareButtons url={URL} title={TITLE} />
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
  const shareUrl = URL;

  const xHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    TITLE,
  )}&url=${encodeURIComponent(shareUrl)}`;
  const fbHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    shareUrl,
  )}`;
  const liHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    shareUrl,
  )}`;

  async function onCopy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const el = document.createElement("textarea");
        el.value = shareUrl;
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
