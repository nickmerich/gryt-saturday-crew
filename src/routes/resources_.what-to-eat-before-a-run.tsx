import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteNav, SiteFooter } from "@/components/site/Chrome";
import { ShareButtons } from "@/components/site/ShareButtons";
import heroAsset from "@/assets/pre-run-nutrition.png.asset.json";
import heroImg from "@/assets/img/what-to-eat-before-a-run.webp";

const SITE = "https://grytrunclub.com";
const URL = `${SITE}/resources/what-to-eat-before-a-run`;
const OG_IMAGE = `${SITE}${heroAsset.url}`;
const TITLE = "What to Eat Before a Run: Timing & Portions · gryt run club";
const DESCRIPTION =
  "Wondering what should i eat before i run? Get exact timing and portion sizes for easy runs, tempo work, and long runs so you can skip the stomach trouble.";
const PUBLISHED = "2026-08-31";
const UPDATED = "2026-12-07";
const OG_TITLE = "What to Eat Before a Run: Timing and Portions for Every Run Type";
const OG_DESCRIPTION =
  "A low-fat, low-fiber meal 3 to 4 hours out plus a small carb snack 30 to 60 minutes before covers most runs. Scale the portions to your distance and effort.";

const SECTIONS: Array<{ id: string; label: string }> = [
  { id: "start", label: "What Should I Eat Before I Run? Start With the Run Itself" },
  { id: "timing", label: "How Long Before a Run Should You Eat?" },
  { id: "carbs", label: "How Many Carbs Do You Need Before Running?" },
  { id: "simple-vs-complex", label: "Simple vs. Complex Carbs" },
  { id: "avoid", label: "What Food Should You Avoid Before a Run?" },
  { id: "sensitive", label: "Sensitive-Stomach and Hot-Weather Plan" },
  { id: "example", label: "A Worked Example: Saturday 7 AM With GRYT" },
  { id: "faqs", label: "FAQs" },
  { id: "conclusion", label: "Conclusion" },
];

const FAQS: Array<{ q: string; a: string }> = [
  {
    q: "Is it good to run on an empty stomach?",
    a: "For a short, easy run of 30 to 45 minutes, yes. Your stored fuel from the night before is usually enough. For anything longer or harder, eat something small first, because running low on carbohydrates makes the effort feel heavier.",
  },
  {
    q: "What should I eat 30 minutes before a run?",
    a: "Pick one small, simple, low-fiber carb. Half a banana, a slice of white toast, or a few spoonfuls of applesauce all work. Avoid fat, fiber, and protein this close to the start, since they digest slowly and can sit heavy while you run.",
  },
  {
    q: "What is the 80% rule for running?",
    a: "There is no single official definition, and people use the phrase in different ways. It usually points to keeping most of your running at an easy, conversational effort. If you can talk in full sentences, you're in the right zone.",
  },
  {
    q: "Can I drink coffee before a run?",
    a: "Yes, for most people. One cup is usually fine. The trouble comes from several cups or coffee on a totally empty stomach, which can cause nausea or a rush to the bathroom. Pair it with a few bites of toast if that's you.",
  },
  {
    q: "Are gels better than real food before a run?",
    a: "Not for most pre-run needs. Real food works well for the meal and the snack, and it costs less. Gels and sports drinks earn their place on long runs, where they're easy to carry and swallow while moving. Test any gel on a training day first.",
  },
  {
    q: "What should I eat after a run to recover?",
    a: "Combine carbohydrates and protein within 30 to 45 minutes of finishing. Chocolate milk, eggs on toast, a smoothie with protein, or rice with chicken all work. Getting it in soon matters more than the exact food.",
  },
  {
    q: "Does what I eat the night before a morning run matter?",
    a: "Yes. Your fuel for an early run comes mostly from the day before. A dinner built around carbs with some protein and little fat sets you up better than a rushed snack at 6 AM.",
  },
];

export const Route = createFileRoute("/resources_/what-to-eat-before-a-run")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      {
        name: "keywords",
        content:
          "what to eat before a run, pre-run nutrition, running fueling, morning run empty stomach, pre run snack, runner hydration, Pittsburgh run club",
      },
      { property: "og:title", content: OG_TITLE },
      { property: "og:description", content: OG_DESCRIPTION },
      { property: "og:type", content: "article" },
      { property: "og:url", content: URL },
      { property: "og:site_name", content: "gryt run club" },
      { property: "og:image", content: OG_IMAGE },
      { property: "article:published_time", content: PUBLISHED },
      { property: "article:modified_time", content: UPDATED },
      { property: "article:author", content: "Nick Merich" },
      { property: "article:section", content: "Training" },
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
          headline: OG_TITLE,
          description: DESCRIPTION,
          datePublished: PUBLISHED,
          dateModified: UPDATED,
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
            { "@type": "ListItem", position: 2, name: "What to Eat Before a Run", item: URL },
          ],
        }),
      },
    ],
  }),
  component: PreRunNutritionPage,
});

const LINK =
  "text-foreground underline underline-offset-4 hover:text-foreground transition-colors";

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="text-2xl md:text-3xl font-bold mt-12 mb-2 scroll-mt-24">
      {children}
    </h2>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-disc pl-6 space-y-2 marker:text-blue">
      {items.map((i) => (
        <li key={i}>{i}</li>
      ))}
    </ul>
  );
}

function PreRunNutritionPage() {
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
          <p className="eyebrow text-foreground mt-8 mb-5">TRAINING · 8 MIN READ</p>
          <h1 className="display-condensed uppercase text-[clamp(38px,6.4vw,88px)] leading-[0.95]">
            What to Eat Before a Run: Timing &amp; Portions
          </h1>
          <p className="mt-4 text-foreground/60 text-sm italic">
            Updated December 7, 2026
          </p>
          <p className="mt-7 text-foreground/75 text-lg md:text-xl leading-[1.55]">
            If you're asking what should I eat before I run, the short answer is
            a balanced, low-fat, low-fiber meal 3 to 4 hours out, plus a small
            carb snack like a banana or toast 30 to 60 minutes before if you
            need it. Scale the portion to how far and how hard you're running,
            and skip high-fat, high-fiber, and spicy foods that cause stomach
            trouble.
          </p>

          <img
            src={heroImg}
            alt="Banana, white toast, and a bowl of oatmeal laid out on a counter as simple pre-run foods"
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
              Most pre-run problems come from timing and portions, not from the
              food itself. A fine meal eaten too late turns into a side stitch
              at mile two.
            </p>
            <p>
              <a href="https://grytrunclub.com/" className={LINK}>
                GRYT Run Club
              </a>{" "}
              is a free, in-person running group that meets every Saturday at 7
              AM on the Montour/Peters Trail in McMurray, PA, so this guide is
              built around real early-morning runs. Work through the steps in
              order.
            </p>

            <H2 id="start">What Should I Eat Before I Run? Start With the Run Itself</H2>
            <p>
              Your fueling plan starts with the run, not the menu. Before you
              pick a food, decide how long you'll be out and how hard you'll
              push. Everything else follows from that.
            </p>
            <p>Use this rule of thumb for each run type:</p>
            <Bullets
              items={[
                "Easy run, under 45 minutes: You need very little. A small snack or nothing at all works for most people.",
                "Intervals or tempo work: Hard effort asks more of your stomach and your legs. Eat a proper meal 3 to 4 hours out, then a small, simple carb snack closer to the start.",
                "Long run, beyond 60 to 90 minutes: Start fueled and plan to eat during the run too. We cover that number below.",
              ]}
            />
            <p>
              Easy running means you can hold a conversation the whole way.
              That's most of what happens on a Saturday with the crew, and it's
              why a big pre-run meal usually isn't needed. If you're not sure
              whether your pace counts as easy, our guide on{" "}
              <Link
                to="/resources/articles/$slug"
                params={{ slug: "easy-run-pace" }}
                className={LINK}
              >
                easy run pace
              </Link>{" "}
              walks through how to tell.
            </p>

            <H2 id="timing">How Long Before a Run Should You Eat?</H2>
            <p>
              The further out you eat, the more you can eat. The closer you get
              to the start, the smaller and simpler it needs to be.
            </p>
            <p>
              Finish a full meal 3 to 4 hours before you run. That gives your
              stomach time to empty, so the food becomes fuel instead of weight.
              Think rice with eggs, oatmeal with a banana, or pasta with lean
              protein. Keep fat and fiber low, since both slow digestion.
            </p>
            <p>
              Then check the clock. If it has been more than 3 to 4 hours since
              you last ate, add a small carbohydrate snack 30 to 60 minutes
              before you start. Half a banana, a slice of white toast, or a few
              spoonfuls of applesauce all do the job. If you ate recently, skip
              the snack.
            </p>
            <p>Here's how the windows compare:</p>
            <Bullets
              items={[
                "3 to 4 hours out: a full, balanced meal",
                "30 to 60 minutes out: a small, simple carb snack, only if you need it",
                "Under 20 minutes: a few quick bites at most, or nothing for an easy run",
              ]}
            />
            <p>
              Time of day changes the math too. If you run at dawn, your "3 to 4
              hours out" meal is last night's dinner. Our piece on the{" "}
              <Link
                to="/resources/articles/$slug"
                params={{ slug: "best-time-of-day-to-run" }}
                className={LINK}
              >
                best time of day to run
              </Link>{" "}
              covers how to plan around that.
            </p>

            <H2 id="carbs">How Many Carbs Do You Need Before Running?</H2>
            <p>
              Carbohydrates are your main running fuel, and most runners don't
              eat enough of them. Johns Hopkins Medicine recommends that people
              who run regularly get 60% to 70% of their daily calories from
              carbohydrates. Research cited by USU Extension found that up to
              80% of endurance runners fail to eat enough carbohydrates for
              their training.
            </p>
            <p>
              Portions follow the same logic as timing. Scale them to your body
              size and the length of the run:
            </p>
            <Bullets
              items={[
                "Short, easy run: a small snack is plenty. Your body already holds enough stored fuel for 30 to 45 minutes.",
                "Harder or longer effort: a moderate meal 3 to 4 hours out, built around carbs, with a little protein.",
                "Bigger body, longer run: a larger portion. Someone running 90 minutes needs more than someone jogging 30.",
              ]}
            />
            <p>
              Don't try to hit an exact number before a run. Aim for a meal that
              leaves you comfortable, not stuffed, and a snack that takes the
              edge off hunger.
            </p>
            <p>
              What about running on an empty stomach? For a short, easy run,
              it's fine. If you're out the door within 20 to 30 minutes of
              waking up for a 30 to 45 minute jog, a few bites of something
              simple is optional. For anything longer or harder, eat first.
            </p>

            <H2 id="simple-vs-complex">
              Simple vs. Complex Carbs: What to Eat 30 Minutes vs. 3 Hours Before
            </H2>
            <p>
              Simple, low-fiber carbs belong in the last hour before a run, and
              complex carbs belong in the meal 3 to 4 hours out. Simple carbs
              digest fast and leave your stomach quickly. Complex carbs digest
              slowly and give steadier fuel, which is why they need more lead
              time.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[15px] border border-foreground/15">
                <thead>
                  <tr className="border-b border-foreground/15 bg-foreground/5">
                    <th className="p-3"></th>
                    <th className="p-3">Simple, low-fiber carbs</th>
                    <th className="p-3">Complex carbs</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["When to eat", "30 to 60 minutes out", "3 to 4 hours out"],
                    ["Portion", "Small, a few bites", "A full meal"],
                    [
                      "Examples",
                      "Banana, white toast, applesauce, pretzels, dates",
                      "Oatmeal, brown rice, whole-grain pasta, sweet potato",
                    ],
                    [
                      "Why",
                      "Fast to digest, light on the stomach",
                      "Slower digestion, longer-lasting fuel",
                    ],
                  ].map((row) => (
                    <tr key={row[0]} className="border-b border-foreground/15 align-top">
                      <th scope="row" className="p-3 font-bold">{row[0]}</th>
                      <td className="p-3">{row[1]}</td>
                      <td className="p-3">{row[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              So what should you eat 30 minutes before a run? Pick one simple
              carb and keep it small: half a banana, a slice of white toast, or
              a few spoonfuls of applesauce. Skip anything with much fat, fiber,
              or protein.
            </p>
            <p>
              What about gels and sports drinks versus real food? Real food is
              cheaper and works well for the pre-run snack and the meal. Gels
              and drinks earn their place in long runs, because they're easy to
              carry and easy to swallow while moving. Some runners with touchy
              stomachs tolerate a liquid better than a solid before a run, so a
              diluted sports drink can be a smart choice. Try either one on a
              training day first.
            </p>

            <H2 id="avoid">What Food Should You Avoid Before a Run?</H2>
            <p>
              Avoid anything that slows digestion or irritates your gut,
              especially in the last few hours.
            </p>
            <Bullets
              items={[
                "High-fat foods. Fat slows stomach emptying. A burger or a pile of cheese two hours out is a gamble. Keep fat light, like a thin layer of peanut butter, not a spoonful.",
                "High-fiber foods. Beans, raw vegetables, and bran cereal are great at dinner and rough at mile two. Save them for after the run.",
                "Spicy food. Fine most days, risky when your body is bouncing for an hour.",
                "Dairy, for some people. Milk, yogurt, and cheese cause stomach trouble for a lot of runners and none for others. If you know it bothers you, skip it beforehand.",
                "Too much caffeine. One coffee is fine for most people. Several cups, or coffee on a completely empty stomach, can bring on nausea or a rush to the bathroom. Pair it with a few bites of toast.",
                "Anything new. Race day and group-run mornings are the wrong time to test a new food.",
              ]}
            />
            <p>
              The fix for almost all of it is simple: swap the problem food for
              a plain, low-fiber carb and move the big meal earlier. Skip the
              almonds. Eat the banana.
            </p>

            <H2 id="sensitive">A Sensitive-Stomach and Hot-Weather Fueling Plan</H2>
            <p>
              If your stomach acts up on runs, shrink everything and simplify
              it. Eat your full meal at the far end of the window, closer to 4
              hours out. Keep it plain: white rice, eggs, white toast, a banana.
              Then use liquid carbs for the last hour, like a diluted sports
              drink or juice, in small sips.
            </p>
            <p>
              Heat changes the picture. When it's hot and humid, you sweat more,
              so you need more fluid, and a heavy meal sits worse in your
              stomach. Drink water steadily through the day before a run instead
              of chugging right before the start. Pale-yellow urine is a good
              sign.
            </p>
            <p>
              More isn't always better, though. Testing at the finish of the
              Boston Marathon found hyponatremia, a dangerous drop in blood
              sodium, in 13% of runners (2026, vendor-reported). Drinking far
              past thirst is one way to get there. Drink to thirst, and on long,
              hot runs, include some sodium through a sports drink or salty
              snack.
            </p>

            <H2 id="example">
              A Worked Example: Fueling for a Saturday 7 AM Run With GRYT Run Club
            </H2>
            <p>
              Here's what a real Saturday looks like. GRYT Run Club has no
              training plans and no meal plans, so treat this as one way to do
              it, not a rule.
            </p>
            <p>
              <strong className="text-foreground">Friday dinner.</strong> Rice
              or pasta with chicken or eggs, a little olive oil, and cooked
              vegetables. This is your fuel for the morning.
            </p>
            <p>
              <strong className="text-foreground">Saturday, 6:15 AM.</strong>{" "}
              Eat a small snack, like half a banana or a slice of white toast.
              You're out the door by 6:45.
            </p>
            <p>
              <strong className="text-foreground">7:00 AM.</strong> About 4
              miles on the Montour/Peters Trail at an easy effort. You can talk
              the whole way, so a light stomach is all you need.
            </p>
            <p>
              <strong className="text-foreground">After.</strong> Coffee in the
              parking lot, then a real breakfast with carbs and protein. Eggs on
              toast works.
            </p>
            <p>
              Easy effort is the point. Most of your miles should feel
              conversational, and that's why a big pre-run meal isn't needed.
              Afterward, a{" "}
              <Link to="/resources/recap" className={LINK}>
                run recap
              </Link>{" "}
              helps you note what you ate and how the run felt, so you can
              adjust. The{" "}
              <Link to="/resources/playbooks" className={LINK}>
                GRYT playbooks
              </Link>{" "}
              cover the rest of building the habit.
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
              Most pre-run trouble comes down to timing and portions. Eat a
              low-fat, low-fiber meal 3 to 4 hours out, add a small simple carb
              30 to 60 minutes before if you need it, and skip the foods that
              slow your stomach down.
            </p>
            <p>
              Before your next run, pick one change and test it on an easy day:
              move your meal earlier, or swap in a banana for whatever was
              bothering you. Write down how it felt, and keep what works. Over a
              few weeks you'll build a pre-run routine that fits your stomach,
              your schedule, and the kind of run you're doing.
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
