import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteNav, SiteFooter } from "@/components/site/Chrome";
import { ShareButtons } from "@/components/site/ShareButtons";

const SITE = "https://grytrunclub.com";
const URL = `${SITE}/resources/eqt-pittsburgh-10-miler-2026`;
const HERO_SRC = "/articles/eqt-pittsburgh-10-miler-2026.webp";
const OG_IMAGE = `${SITE}${HERO_SRC}`;
const HERO_ALT =
  "Runners at the West Carson Street start line of the EQT Pittsburgh 10 Miler on race morning";
const TITLE = "EQT Pittsburgh 10 Miler 2026: Race Guide & Training - GRYT Run Club";
const OG_TITLE =
  "EQT Pittsburgh 10 Miler 2026: Start Time, Rules, Bib Pickup and Training Plan";
const DESCRIPTION =
  "Get the eqt 10 miler 2026 guide: 8:30 AM start, bib pickup, pace and age rules, gear check, and a 10 to 12 week training plan for race day.";
const OG_DESCRIPTION =
  "Start time, bib pickup at DICK'S House of Sport, the 16 minute per mile pace rule, gear check tips, and a 10 to 12 week plan to get ready for Pittsburgh's record-setting 10 Miler.";
const PUBLISHED = "2026-08-28";
const MODIFIED = "2026-12-20";

const SECTIONS: Array<{ id: string; label: string }> = [
  { id: "schedule", label: "Date, Start Time and Schedule" },
  { id: "rules", label: "Age and Pace Requirements" },
  { id: "logistics", label: "Bib Pickup, Gear Check and Race Day Logistics" },
  { id: "route", label: "Route and What the Course Feels Like" },
  { id: "train", label: "How to Train in 10 to 12 Weeks" },
  { id: "group", label: "Where to Train With a Group" },
  { id: "fees", label: "Entry Fees, Sold-Out Races and the Steel City Series" },
  { id: "faqs", label: "FAQs" },
  { id: "conclusion", label: "Conclusion" },
];

const FAQS: Array<{ q: string; a: string }> = [
  {
    q: "Can beginners run the EQT Pittsburgh 10 Miler?",
    a: "Yes, if you can run 3 to 4 miles comfortably and have 10 to 12 weeks to build. You must be at least 14 and hold a pace of 16 minutes/mile or faster. Walk-run intervals work as long as you stay within that pace.",
  },
  {
    q: "What should I eat before the 10 Miler?",
    a: "Eat something familiar two to three hours before the start, and keep it easy to digest. Don't try anything new on race morning. If you plan to use a gel mid-race, practice it on a long run first.",
  },
  {
    q: "How long does it take to train for a 10-mile race?",
    a: "Most runners need 10 to 12 weeks of consistent training from a base of 3 to 4 miles. If you already run 5 or more miles regularly, you may need less. Build a base first, then add the long run.",
  },
  {
    q: "Is the Pittsburgh 10 Miler course hilly?",
    a: "Expect hills. The route runs through the North Shore, Strip District, and Downtown, and Pittsburgh is not flat. We don't have an elevation profile, so study the official course map and train one hilly run a week.",
  },
  {
    q: "Do I need a formal training plan to run the 10 Miler?",
    a: "No. Three consistent runs a week, with one long run and one hilly run, is enough structure for most runners. Keep weekly mileage growth modest and taper before race day.",
  },
  {
    q: "How much does the 10 Miler cost to enter?",
    a: "Registration is paid. We don't list a fee here because it can change, so check the official race site for the current price and for what happens if the race sells out.",
  },
];

export const Route = createFileRoute("/resources_/eqt-pittsburgh-10-miler-2026")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      {
        name: "keywords",
        content:
          "EQT Pittsburgh 10 Miler, eqt 10 miler 2026, Pittsburgh 10 miler bib pickup, 10 mile training plan, Pittsburgh road race, Pittsburgh run club",
      },
      { property: "og:title", content: OG_TITLE },
      { property: "og:description", content: OG_DESCRIPTION },
      { property: "og:type", content: "article" },
      { property: "og:url", content: URL },
      { property: "og:site_name", content: "gryt run club" },
      { property: "og:image", content: OG_IMAGE },
      { property: "article:published_time", content: PUBLISHED },
      { property: "article:modified_time", content: MODIFIED },
      { property: "article:author", content: "Nick Merich" },
      { property: "article:section", content: "Racing" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: OG_TITLE },
      { name: "twitter:description", content: OG_DESCRIPTION },
      { name: "twitter:image", content: OG_IMAGE },
    ],
    links: [{ rel: "canonical", href: URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Article",
          headline: TITLE,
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
          image: OG_IMAGE,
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
            { "@type": "ListItem", position: 2, name: "EQT Pittsburgh 10 Miler 2026", item: URL },
          ],
        }),
      },
    ],
  }),
  component: TenMilerPage,
});

const H2 = "text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24";
const LINK =
  "text-foreground underline underline-offset-4 hover:text-foreground transition-colors";

function TenMilerPage() {
  return (
    <main className="bg-background text-foreground">
      <SiteNav />
      <article className="px-6 sm:px-12 lg:px-24 py-14 md:py-20 border-b border-foreground/15">
        <div className="max-w-[760px] mx-auto">
          <Link
            to="/resources"
            className="eyebrow text-foreground hover:text-foreground transition-colors"
          >
            ← All resources
          </Link>
          <p className="eyebrow text-foreground mt-8 mb-5">RACING · 8 MIN READ</p>
          <h1 className="display-condensed uppercase text-[clamp(38px,6.4vw,88px)] leading-[0.95]">
            EQT Pittsburgh 10 Miler 2026: Race Guide &amp; Training
          </h1>
          <p className="mt-7 text-foreground/75 text-lg md:text-xl leading-[1.55]">
            Updated December 20, 2026
          </p>

          <img
            src={HERO_SRC}
            alt={HERO_ALT}
            loading="lazy"
            className="mt-10 w-full border border-foreground/15"
          />

          <nav
            aria-label="Table of contents"
            className="mt-10 border border-foreground/15 p-5"
          >
            <p className="eyebrow text-foreground/70 mb-3">In this guide</p>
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
            <p>
              The EQT Pittsburgh 10 Miler 2026 drew a record field of 6,500
              runners and walkers across the 10 Miler and 10K combined. This
              guide gives you the start time, bib pickup, pace and age rules,
              what we know about the route, and a 10 to 12 week plan to get
              ready. It also points you to a free Saturday group run if you want
              company on the long miles.
            </p>

            <h2 id="schedule" className={H2}>
              EQT 10 Miler 2026 Date, Start Time and Schedule
            </h2>
            <p>
              The 10 Miler starts at 8:30 AM on West Carson Street. That is the
              start line you want to be standing on, with time to spare.
            </p>
            <p>
              The 2026 race was a sold-out, record-setting event. The 10 Miler
              and 10K together reached 6,500 runners and walkers in 2026, and
              they came from 33 different states. Those numbers cover both
              distances, not the 10 Miler alone.
            </p>
            <p>
              Here is what we can't give you: a confirmed race date. We only
              have the 8:30 AM start time and the West Carson Street start line,
              and we won't guess at a date. Check the official race site at
              pittsburgh10miler.org for the date and the current schedule before
              you plan travel or take time off.
            </p>
            <p>Here is the day in order, as far as we can confirm it:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong className="text-foreground">Three days before:</strong>{" "}
                bib and shirt pickup at DICK'S House of Sport
              </li>
              <li>
                <strong className="text-foreground">Race morning:</strong> gear
                check and arrival at the West Carson Street start
              </li>
              <li>
                <strong className="text-foreground">8:30 AM:</strong> the 10
                Miler starts
              </li>
              <li>
                <strong className="text-foreground">After the finish:</strong>{" "}
                shuttle back to start-line parking
              </li>
            </ul>

            <h2 id="rules" className={H2}>
              What Are the Age and Pace Requirements?
            </h2>
            <p>
              You must be at least 14 years old on race day to run the 10 Miler.
              You must also hold a minimum pace of 16 minutes/mile so the city
              can keep to its scheduled road reopenings.
            </p>
            <p>
              In plain words, 16 minutes per mile is a brisk walk. Across 10
              miles, that works out to about 2 hours and 40 minutes of moving
              time. If you walk-run, you have room. If you stop for long breaks,
              you do not.
            </p>
            <p>
              Strollers, bicycles, and skateboards are not allowed on the
              course. Plan accordingly if you usually run with a stroller.
            </p>

            <h2 id="logistics" className={H2}>
              Bib Pickup, Gear Check and Race Day Logistics
            </h2>
            <p>
              Pickup, gear check, and arrival happen in a fixed order. Do them
              in this order and you avoid most race-morning stress.
            </p>
            <ol className="list-decimal pl-6 space-y-3">
              <li>
                <strong className="text-foreground">
                  Pick up your bib and shirt at DICK'S House of Sport.
                </strong>{" "}
                Pickup runs during the three days before the race. Go early in
                that window. Check the official race site for exact hours before
                you drive over.
              </li>
              <li>
                <strong className="text-foreground">
                  Pin your bib and lay out your gear the night before.
                </strong>{" "}
                Wear nothing on race day that you haven't already worn on a long
                run. Spring weather in Pittsburgh swings, so a light layer you
                can tie around your waist is worth the hassle.
              </li>
              <li>
                <strong className="text-foreground">
                  Check your bag at the start line.
                </strong>{" "}
                Gear check uses race-issued bags only. Don't show up with your
                own backpack and expect it to be accepted.
              </li>
              <li>
                <strong className="text-foreground">
                  Arrive at the West Carson Street start line before 8:30 AM.
                </strong>{" "}
                Parking fills up, so leave more time than you think you need.
                Aim to be there 60 to 75 minutes ahead of the start.
              </li>
              <li>
                <strong className="text-foreground">
                  Run the race, then take the shuttle back.
                </strong>{" "}
                After you finish, use the post-race shuttle to return to the
                start-line parking area.
              </li>
            </ol>
            <p>
              If the race sells out before you register, don't assume a waitlist
              or transfer exists. Check the official site for what the
              organizers offer.
            </p>

            <h2 id="route" className={H2}>
              EQT 10 Miler 2026 Route and What the Course Feels Like
            </h2>
            <p>
              The 10 Miler runs through Pittsburgh's North Shore, Strip
              District, and Downtown neighborhoods. That is the route we can
              confirm. The rest of the course details, we don't have.
            </p>
            <p>
              We could not find a detailed elevation profile for the 2026
              course, so we won't tell you how many feet you climb or where the
              hills sit. Pull up the official course map on the race site before
              race day and study it. Know where the turns are and where the
              course climbs.
            </p>
            <p>
              What we can say: this is Pittsburgh. Pittsburgh does not do flat.
              Expect some hills, and expect them to matter more late in the race
              than early.
            </p>
            <p>
              So train for them. If you live in the South Hills or near the
              Montour Trail, you already have real elevation within a short
              drive. Add one hilly run to your week. Even a short one builds leg
              strength and mental tolerance that flat miles don't.
            </p>
            <p>
              On the hilly run, shorten your stride and keep your effort steady
              on the way up instead of charging the climb. Let the downhill come
              to you without braking hard, since pounding the descent tires your
              quads. Practice this once a week and the climbs on race day will
              feel familiar rather than like a surprise.
            </p>

            <h2 id="train" className={H2}>
              How to Train for a 10 Miler in 10 to 12 Weeks
            </h2>
            <p>
              Ten miles rewards aerobic base more than speed. It punishes
              runners who skip the long run. Here is a plan you can follow over
              10 to 12 weeks.
            </p>
            <ol className="list-decimal pl-6 space-y-3">
              <li>
                <strong className="text-foreground">Build a base first.</strong>{" "}
                Complete a base-building phase before you start race-specific
                work. If you can run 3 to 4 miles comfortably, you are ready to
                begin.
              </li>
              <li>
                <strong className="text-foreground">Run three days a week.</strong>{" "}
                Three runs a week, every week, gets most runners to the finish
                line feeling good. Consistency beats everything else.
              </li>
              <li>
                <strong className="text-foreground">Add a weekly long run.</strong>{" "}
                Pick one run each week and make it the longest. Add about a mile
                every one to two weeks. Take an easier week every third week so
                your body can absorb the work.
              </li>
              <li>
                <strong className="text-foreground">
                  Keep mileage growth modest.
                </strong>{" "}
                Keep your weekly mileage increases small to lower your injury
                risk. The aerobic engine rebuilds faster than the connective
                tissue, and the runners who get hurt are the ones who jump ahead.
              </li>
              <li>
                <strong className="text-foreground">Make one run a hilly run.</strong>{" "}
                Swap one of your three runs for a route with real climbs. Run it
                by effort, not by pace.
              </li>
              <li>
                <strong className="text-foreground">
                  You don't need 10 miles in training.
                </strong>{" "}
                Getting to 8 is enough. Race-day energy and a taper carry you the
                rest of the way.
              </li>
              <li>
                <strong className="text-foreground">Taper in the final week.</strong>{" "}
                Cut your mileage back so your legs show up fresh.
              </li>
            </ol>
            <p>
              Then pace the race conservatively. Run the first two miles slower
              than you think you need to. By mile six, you'll be glad you did.
            </p>

            <h2 id="group" className={H2}>
              Where to Train With a Group in Pittsburgh
            </h2>
            <p>
              Solo training works. A standing group run makes the long weeks
              easier to keep.
            </p>
            <p>
              <a href={SITE} className={LINK}>
                GRYT Run Club
              </a>{" "}
              is a free, in-person running group that meets every Saturday at 7
              AM on the Montour/Peters Trail in McMurray, PA. Walkers, joggers,
              and runners all show up, cover about 4 miles together, and grab
              coffee in the parking lot after. It is free, always, and nobody
              gets left behind.
            </p>
            <p>
              To be clear, GRYT is not an official 10 Miler program or a
              training plan. It is a weekly appointment with a crew, and that is
              useful when your long run falls on a cold Saturday. Identity beats
              motivation. You don't have to want to run. You just have to show
              up.
            </p>
            <p>
              More on why it works:{" "}
              <Link to="/resources/running-with-a-group" className={LINK}>
                Running With a Group: Why It Makes You Faster and Less Likely to
                Quit
              </Link>
              . Want to compare options first? Read{" "}
              <Link
                to="/resources/playbooks/best-free-running-clubs-pittsburgh-2026"
                className={LINK}
              >
                the best free running clubs in Pittsburgh in 2026
              </Link>
              . Consistency compounds, especially when people expect you at the
              trailhead at 7 AM on Saturday. When you are ready,{" "}
              <Link to="/" hash="join" className={LINK}>
                see Saturday's run →
              </Link>
              . If you are still choosing a group,{" "}
              <Link
                to="/resources/playbooks/gryt-vs-yinz-run-club"
                className={LINK}
              >
                GRYT vs Yinz Run Club
              </Link>{" "}
              lays out how two Pittsburgh-area options differ.
            </p>

            <h2 id="fees" className={H2}>
              Entry Fees, Sold-Out Races and the Steel City Series
            </h2>
            <p>
              Registration is paid, and we don't list a fee figure here. Check
              the official race site for current fees and for how sold-out races
              are handled.
            </p>
            <p>
              If you want a bigger season goal, look at the Steel City Series.
              It recognizes athletes who complete three specific P3R events in
              one calendar year, including the EQT Pittsburgh 10 Miler. In 2026,
              685 runners earned recognition for completing the full series.
            </p>
            <p>Prices and plan limits verified as of December 2026.</p>

            <h2 id="faqs" className={H2}>
              FAQs
            </h2>
            <div className="space-y-6">
              {FAQS.map((f) => (
                <div key={f.q}>
                  <h3 className="text-foreground font-bold text-[17px] md:text-[18px] mb-1.5">
                    {f.q}
                  </h3>
                  <p>{f.a}</p>
                </div>
              ))}
            </div>

            <h2 id="conclusion" className={H2}>
              Conclusion
            </h2>
            <p>
              Pick your training start date now: count back 10 to 12 weeks from
              race day, build a 3 to 4 mile base, and add one long run and one
              hilly run each week. Confirm the race date, bib pickup hours, and
              course map on the official site, and show up at West Carson Street
              early.
            </p>
          </div>

          <div className="mt-14 flex flex-wrap gap-4">
            <Link to="/" hash="join" className="btn-primary">
              See Saturday's run →
            </Link>
            <Link
              to="/resources"
              className="inline-flex items-center px-6 py-3 text-sm font-bold uppercase tracking-[0.12em] border border-foreground/40 text-foreground hover:border-blue hover:text-foreground/70 transition-colors"
            >
              Back to Resources
            </Link>
          </div>
        </div>
        <ShareButtons url={URL} title={TITLE} />
      </article>
      <SiteFooter />
    </main>
  );
}
