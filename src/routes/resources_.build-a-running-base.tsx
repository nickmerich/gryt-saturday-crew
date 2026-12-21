import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteNav, SiteFooter } from "@/components/site/Chrome";
import { ShareButtons } from "@/components/site/ShareButtons";
import heroAsset from "@/assets/running-base-pittsburgh.png.asset.json";
import heroImg from "@/assets/img/build-a-running-base.webp";

const SITE = "https://grytrunclub.com";
const URL = `${SITE}/resources/build-a-running-base`;
const HERO = `${SITE}${heroAsset.url}`;
const TITLE = "How to Build a Running Base Before Your First Race · gryt";
const OG_TITLE = "How to Build a Running Base Before Your First Race: A Base Building Plan";
const DESCRIPTION =
  "Follow this base building running plan to prep for your first race: 8 to 12 weeks of easy miles, one long run, and a clear path to race training.";
const OG_DESCRIPTION =
  "A base building running plan for first-race and comeback runners: how long it takes, how to build weekly volume safely, and when your body is ready for race training.";
const PUBLISHED = "2026-08-31";
const MODIFIED = "2026-12-21";

const SECTIONS: Array<{ id: string; label: string }> = [
  { id: "what", label: "What is base building in running, and why does it matter?" },
  { id: "how-long", label: "How long does it take to build a running base?" },
  { id: "pace", label: "What pace should a base building running plan use?" },
  { id: "steps", label: "How to build your base, step by step" },
  { id: "ten-percent", label: "Should you follow the 10 percent rule to avoid injury?" },
  { id: "ready", label: "How do you know your base is ready for a race plan?" },
  { id: "faqs", label: "FAQs" },
  { id: "conclusion", label: "Conclusion" },
];

const FAQS: Array<{ q: string; a: string }> = [
  {
    q: "Can I take walk breaks during base building?",
    a: "Yes. Walk breaks are a tool, not a setback. Running for 2 minutes and walking for 1 still trains your body to handle the work. They train your body to handle the work while you build the habit.",
  },
  {
    q: "Should I do speed work during a base phase?",
    a: "No. Save intervals and tempo runs for your race plan. The base phase is for easy aerobic running. The exception is a few relaxed strides of 15 to 20 seconds at the end of an easy run once or twice a week, which keep your legs lively without adding real intensity.",
  },
  {
    q: "Is building a base for a 5K different from building one for a marathon?",
    a: "The method is the same: easy running, gradual volume, one long run. The difference is how much you need before starting the plan. A short race asks for a steady three-day habit. A marathon asks for far more weekly volume and a much longer long run, so the base phase takes more time.",
  },
  {
    q: "How many miles make a solid running base?",
    a: "Some coaches suggest a cumulative total of several hundred miles as a rough yardstick. Treat it as a reference point, not a rule. Time and consistency tell you more. If you can run your usual week without lingering soreness, and your easy runs feel easy, your base is doing its job.",
  },
  {
    q: "Should I follow the 10 percent rule?",
    a: "It is a fine conservative habit, but it is not proven to prevent injury. Pair it with a cap on any single run relative to your longest run in the past month, plus strength work, sleep, and deload weeks. Those habits protect you better than a single percentage does.",
  },
  {
    q: "Do I need a running group to build a base?",
    a: "No, but it helps. Easy miles are easy to skip when nothing is on the calendar. GRYT Run Club meets every Saturday at 7 AM on the Montour/Peters Trail in McMurray, PA. It is free, and it gives your long run a standing appointment. It does not provide a training plan.",
  },
];

export const Route = createFileRoute("/resources_/build-a-running-base")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      {
        name: "keywords",
        content:
          "running base, base building, how to start running, first race training, easy pace, 10 percent rule, beginner runner, Pittsburgh run club",
      },
      { property: "og:title", content: OG_TITLE },
      { property: "og:description", content: OG_DESCRIPTION },
      { property: "og:type", content: "article" },
      { property: "og:url", content: URL },
      { property: "og:site_name", content: "gryt run club" },
      { property: "og:image", content: HERO },
      { property: "article:published_time", content: PUBLISHED },
      { property: "article:modified_time", content: MODIFIED },
      { property: "article:author", content: "Nick Merich" },
      { property: "article:section", content: "Training" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: OG_TITLE },
      { name: "twitter:description", content: OG_DESCRIPTION },
      { name: "twitter:image", content: HERO },
    ],
    links: [{ rel: "canonical", href: URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Article",
          headline: "How to Build a Running Base Before Your First Race",
          description: DESCRIPTION,
          datePublished: PUBLISHED,
          dateModified: MODIFIED,
          author: { "@type": "Person", name: "Nick Merich" },
          publisher: { "@type": "Organization", name: "gryt run club", url: SITE },
          mainEntityOfPage: URL,
          image: HERO,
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
            { "@type": "ListItem", position: 2, name: "Build a Running Base", item: URL },
          ],
        }),
      },
    ],
  }),
  component: RunningBasePage,
});

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">
      {children}
    </h2>
  );
}

function RunningBasePage() {
  return (
    <main className="bg-background text-foreground">
      <SiteNav />
      <article className="px-6 sm:px-12 lg:px-24 py-14 md:py-20 border-b border-foreground/15">
        <div className="max-w-[760px] mx-auto">
          <Link to="/resources" className="eyebrow text-foreground hover:text-foreground transition-colors">
            ← All resources
          </Link>
          <p className="eyebrow text-foreground mt-8 mb-5">TRAINING · 9 MIN READ</p>
          <h1 className="display-condensed uppercase text-[clamp(40px,7vw,96px)] leading-[0.95]">
            How to Build a Running Base Before Your First Race
          </h1>
          <p className="mt-7 text-foreground/75 text-lg md:text-xl leading-[1.55]">
            A base building running plan is 8 to 12 weeks of mostly easy,
            conversational running, usually three to four days a week, before
            any race-specific training.
          </p>

          <figure className="mt-10 border border-foreground/15">
            <img
              src={heroImg}
              alt="Runner jogging an easy pace on a quiet trail at sunrise during base building"
              width={1536}
              height={1024}
              loading="eager"
              style={{ filter: "none" }}
              className="w-full h-auto"
            />
          </figure>

          <nav aria-label="Table of contents" className="mt-10 border border-foreground/15 p-5">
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
              A base building running plan is 8 to 12 weeks of mostly easy,
              conversational running, usually three to four days a week, before
              any race-specific training. You hold the pace easy, build volume
              gradually, add one long run and optional strides, and start your
              race plan only once the miles feel routine.
            </p>
            <p>
              This guide is for first-race runners and comeback runners. It
              covers what a base is, how long it takes, and the steps to build
              one.
            </p>

            <H2 id="what">What is base building in running, and why does it matter?</H2>
            <p>
              Base building is a stretch of consistent, easy running that comes
              before structured race training. No intervals, no tempo runs, no
              pace targets. You run at a conversational effort, week after week,
              until your body adapts to the work.
            </p>
            <p>
              Those weeks look boring from the outside. Inside, a lot is
              changing. Your cells build more mitochondria, which improve oxygen
              use and aerobic capacity. Your heart and circulatory system get
              better at moving blood to working muscle. Your tendons, ligaments,
              and bones adapt to repeated impact. That last group changes
              slowly, so the work has to be patient.
            </p>
            <p>
              Most race plans assume you already have this foundation. Shorter
              plans assume you can handle a few running days a week, and longer
              plans assume more. If you skip the base, your lungs may keep up
              with the plan while your body's structure does not. That mismatch
              is where shin splints and sore knees start.
            </p>
            <p>
              Significant adaptations like increased mitochondrial density
              typically take 8 to 12 weeks of consistent aerobic training to
              develop, per{" "}
              <a href="https://pacenotes.run/blog/2026-05-14-base-building-running-training-guide.html" target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-4 hover:text-foreground transition-colors">pacenotes.run's 2026 training guide</a>
              . That is why the base is a phase and not a weekend.
            </p>
            <p>
              Consistency beats everything else here. Easy miles done every week
              do more for your first race than a few heroic efforts.
            </p>

            <H2 id="how-long">How long does it take to build a running base?</H2>
            <p>
              Most runners need 8 to 12 weeks of base building. The
              physiological changes that make race training feel manageable,
              like higher mitochondrial density, typically take that long to
              develop. Your starting point decides where in that range you land.
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <span className="text-foreground font-bold">New to running or returning after a long break:</span>{" "}
                Plan for the full 8 to 12 weeks of easy running, three to four
                days a week, before any race plan starts.
              </li>
              <li>
                <span className="text-foreground font-bold">Running once or twice a week:</span>{" "}
                Four to six weeks of steady three-day weeks usually gets you to
                a stable base. Count the weeks you stay healthy, not the weeks
                you survive.
              </li>
              <li>
                <span className="text-foreground font-bold">Already running three or more days a week:</span>{" "}
                You may already have a base. The test is whether your weekly
                volume has been stable and injury-free for several weeks.
              </li>
            </ul>
            <p>
              You will also see mileage targets. One coaching guideline from the
              RRCA says a solid base is a cumulative 300 to 500 miles, as
              described in{" "}
              <a href="https://www.runsforcookies.com/2017/12/base-building-for-beginners.html" target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-4 hover:text-foreground transition-colors">a 2017 base-building post on Runs for Cookies</a>
              . Treat that as one reference point, not a requirement. Three easy
              days a week for 10 weeks gets many beginners into that
              neighborhood without chasing a number.
            </p>
            <p>
              Time and consistency are the real measures. If you can run your
              usual week without lingering soreness, the base is doing its job.
            </p>

            <H2 id="pace">What pace should a base building running plan use?</H2>
            <p>
              Base building runs should feel easy enough to hold a full
              conversation. If you can speak in complete sentences without
              stopping to breathe, you are in the right zone. If you are
              answering in short bursts, back off.
            </p>
            <p>
              On a 1-to-10 effort scale, aim for a 4 or 5. If you want a deeper
              read on this,{" "}
              <Link
                to="/resources/articles/$slug"
                params={{ slug: "easy-run-pace" }}
                className="text-foreground underline underline-offset-4 hover:text-foreground transition-colors"
              >
                Easy Run Pace: How to Tell If You're Running Too Hard
              </Link>{" "}
              covers it.
            </p>
            <p>
              Most people run their easy days too fast. That leaves them too
              tired for the next run and turns every session into a medium-hard
              effort. Slow down until it feels almost too easy. Then keep that
              pace.
            </p>
            <p>
              There is research behind this. Stephen Seiler's work indicates
              that elite endurance athletes do roughly 80% of their training at
              low intensity. That finding comes from elite runners, so you do
              not need to hit an exact ratio. The plain version for you: most of
              your running should be easy, and in a base phase, nearly all of it
              should be.
            </p>
            <p>
              <span className="text-foreground font-bold">Should you do speed work during a base phase?</span>{" "}
              No. Save intervals and tempo runs for your race plan. The one
              exception is a few relaxed strides, which you will find in the
              steps below. They add leg speed without turning a run into a
              workout.
            </p>
            <p>
              <span className="text-foreground font-bold">Can you take walk breaks?</span>{" "}
              Yes. Walk breaks are a tool, not a setback. Running for 2 minutes
              and walking for 1 still trains your body to adapt, and the walk
              breaks shrink on their own as your fitness grows.
            </p>

            <H2 id="steps">How to build your base, step by step</H2>
            <p>
              Follow these steps in order. Each one builds on the last, and none
              of them needs a watch or a pace chart.
            </p>
            <ol className="list-decimal pl-6 space-y-3">
              <li>
                <span className="text-foreground font-bold">Start with three easy days a week.</span>{" "}
                Run at a conversational pace on three non-consecutive days, like
                Monday, Wednesday, and Saturday. The goal is the habit, not the
                miles. Three days is enough to drive adaptation without wrecking
                your recovery.
              </li>
              <li>
                <span className="text-foreground font-bold">Keep the runs short at first.</span>{" "}
                Start with 20 to 30 minutes per run. Resist the urge to go
                longer just because you feel good in week two. Build volume
                slowly by adding minutes or distance, and keep any single run
                close to the length of your longest run from the past month.
              </li>
              <li>
                <span className="text-foreground font-bold">Add a fourth day after four to six weeks.</span>{" "}
                Once three days feels routine and nothing hurts, add a fourth.
                Keep it short and easy. You are adding frequency, not intensity.
              </li>
              <li>
                <span className="text-foreground font-bold">Make one run your long run.</span>{" "}
                Pick one run a week and stretch it, going a bit longer than your
                other runs and slower, if anything. This is the run that teaches
                your body to stay on its feet, which is what race day asks for.
              </li>
              <li>
                <span className="text-foreground font-bold">Add optional strides.</span>{" "}
                At the end of an easy run, once or twice a week, add 4 to 6
                relaxed strides of 15 to 20 seconds. Smooth and quick, never a
                sprint. They keep your legs feeling lively without adding real
                intensity.
              </li>
              <li>
                <span className="text-foreground font-bold">Add two short strength sessions a week.</span>{" "}
                Strength work builds the muscle durability that protects your
                joints as mileage climbs. Keep sessions short.{" "}
                <Link
                to="/resources/articles/$slug"
                params={{ slug: "strength-training-for-runners" }}
                className="text-foreground underline underline-offset-4 hover:text-foreground transition-colors"
              >
                Strength Training for Runners: The 6 Moves That Actually Matter
              </Link>{" "}
                gives you a place to start.
              </li>
              <li>
                <span className="text-foreground font-bold">Take a deload week every 3 to 4 weeks.</span>{" "}
                Cut your mileage noticeably for one week so your body can absorb
                the work. Skipping deloads is how people hit a wall in week
                seven.
              </li>
              <li>
                <span className="text-foreground font-bold">Hold the base for 8 to 12 weeks.</span>{" "}
                Stay consistent long enough for the cardiac and cellular changes
                to happen before you start a race plan.
              </li>
            </ol>
            <p className="text-foreground font-bold">A sample week once you reach four days:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li><span className="text-foreground font-bold">Monday:</span> Easy run, 30 minutes</li>
              <li><span className="text-foreground font-bold">Tuesday:</span> Strength session, 20 minutes</li>
              <li><span className="text-foreground font-bold">Wednesday:</span> Easy run, 30 minutes, with 4 to 6 strides at the end</li>
              <li><span className="text-foreground font-bold">Thursday:</span> Rest</li>
              <li><span className="text-foreground font-bold">Friday:</span> Easy run, 30 minutes, plus a short strength session</li>
              <li><span className="text-foreground font-bold">Saturday:</span> Long run at an easy pace</li>
              <li><span className="text-foreground font-bold">Sunday:</span> Rest</li>
            </ul>
            <p>
              Your Saturday long run is the easiest one to protect when you have
              somewhere to be, and{" "}
              <Link
                to="/resources/running-with-a-group"
                className="text-foreground underline underline-offset-4 hover:text-foreground transition-colors"
              >
                running with a group
              </Link>{" "}
              gives it a standing appointment.{" "}
              <Link to="/" className="text-foreground underline underline-offset-4 hover:text-foreground transition-colors">
                GRYT Run Club
              </Link>{" "}
              is a free, in-person running group that meets every Saturday at 7
              AM on the Montour/Peters Trail in McMurray, PA. You cover about 4
              miles at whatever pace is yours, and nobody gets left behind.
            </p>

            <H2 id="ten-percent">Should you follow the 10 percent rule to avoid injury?</H2>
            <p>
              Treat the 10 percent rule as a conservative habit, not an injury
              shield. It says you should not raise your weekly mileage by more
              than a tenth from one week to the next. A randomized trial of 532
              novice runners found that following it did not lower injury rates
              compared with a standard training program.
            </p>
            <p>
              Newer research points at something more specific. A 2025 study of
              more than 5,000 runners found that a single run more than 10%
              longer than your longest run in the last 30 days is associated with
              overuse injuries. The risk is in the jump, not the weekly total.
            </p>
            <p>
              So cap your longest run against your own recent history. If your
              longest run this month was 4 miles, a 6-mile run is the one that
              bites you. Stack a few other habits on top:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Get at least 7 hours of sleep a night, which matters more as volume climbs.</li>
              <li>Do your two strength sessions.</li>
              <li>Take the deload week even when you feel great.</li>
            </ul>
            <p>Most base-phase injuries come from the same few mistakes:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <span className="text-foreground font-bold">Running easy days too fast.</span>{" "}
                Easy days need to stay easy.
              </li>
              <li>
                <span className="text-foreground font-bold">Skipping rest days.</span>{" "}
                Rest is when your body adapts.
              </li>
              <li>
                <span className="text-foreground font-bold">Jumping into a race plan too soon.</span>{" "}
                Be honest about where you are.
              </li>
              <li>
                <span className="text-foreground font-bold">Ignoring pain.</span>{" "}
                Muscle fatigue is normal. Sharp pain in a joint or bone that
                changes your gait is not. Rest it.
              </li>
            </ul>
            <p>
              If you want a fuller look at adding volume safely,{" "}
              <Link
                to="/resources/increase-running-mileage-without-injury"
                className="text-foreground underline underline-offset-4 hover:text-foreground transition-colors"
              >
                How to Increase Running Mileage Without Getting Injured
              </Link>{" "}
              goes deeper.
            </p>

            <H2 id="ready">How do you know your base is ready for a race plan?</H2>
            <p>
              You are ready when your running has become routine. Check yourself
              against this list:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>You have run three to four days a week for several weeks without skipping more than one run.</li>
              <li>Your easy runs feel easy, not like a grind.</li>
              <li>You finish a week without soreness carrying into the next.</li>
              <li>Your long run feels comfortable, with no walking required.</li>
              <li>You have held the base for a couple of months if you started from scratch.</li>
            </ul>
            <p>
              If you are tracking miles, the 300-500 miles coaching guideline is
              one more reference point, not a gate. Skip the number if the other
              boxes are checked.
            </p>
            <p>
              Do not flip a switch when you start the plan. Add structure
              gradually. Keep most runs easy, then bring in one harder session a
              week and let your body show you how it responds. Rushing that
              handoff is how a good base gets wasted.
            </p>
            <p>
              Your goal race changes how much base you need. A runner training
              for a short race needs a steady three-day habit and a comfortable
              long run. A runner aiming at ten miles or more needs a bigger
              weekly volume and a longer long run before the plan starts. If you
              are picking a first target,{" "}
              <Link
                to="/resources/eqt-pittsburgh-10-miler-2026"
                className="text-foreground underline underline-offset-4 hover:text-foreground transition-colors"
              >
                the EQT Pittsburgh 10 Miler guide
              </Link>{" "}
              walks through what a real race build looks like.
            </p>

            <H2 id="faqs">FAQs</H2>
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

            <H2 id="conclusion">Conclusion</H2>
            <p>
              A base building running plan comes down to easy miles, repeated
              for 8 to 12 weeks, with one long run and a deload week along the
              way. The weeks are routine, and they are what prevent injury when
              you start a race plan.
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
