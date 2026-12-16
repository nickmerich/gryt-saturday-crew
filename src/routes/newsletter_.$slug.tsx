import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { BringAFriend } from "@/components/site/BringAFriend";
import { SiteFooter, SiteNav } from "@/components/site/Chrome";
import { ShareButtons } from "@/components/site/ShareButtons";
import ogImage from "@/assets/og-playbooks.jpg";
import {
  estimateReadMinutes,
  getIssueBySlug,
  NEWSLETTER_ISSUES,
  NEWSLETTER_PUBLICATION,
} from "@/lib/newsletter";

const SITE = NEWSLETTER_PUBLICATION.siteUrl;

export const Route = createFileRoute("/newsletter_/$slug")({
  loader: ({ params }) => {
    const issue = getIssueBySlug(params.slug);
    if (!issue) throw notFound();
    const index = NEWSLETTER_ISSUES.findIndex((item) => item.slug === issue.slug);
    const prevIssue = index > 0 ? NEWSLETTER_ISSUES[index - 1] : null;
    const nextIssue =
      index >= 0 && index < NEWSLETTER_ISSUES.length - 1 ? NEWSLETTER_ISSUES[index + 1] : null;
    return { issue, prevIssue, nextIssue };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Issue not found · GRYT Run Club" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { issue } = loaderData;
    const url = `${SITE}/newsletter/${issue.slug}`;
    const title = `${issue.title} · Doing Hard Things Together · GRYT Run Club`;
    const image = `${SITE}${ogImage}`;
    return {
      meta: [
        { title },
        { name: "description", content: issue.summary },
        { property: "og:title", content: title },
        { property: "og:description", content: issue.summary },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { property: "og:site_name", content: "GRYT Run Club" },
        { property: "og:image", content: image },
        { property: "article:author", content: issue.author },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: issue.summary },
        { name: "twitter:image", content: image },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: issue.title,
            description: issue.summary,
            author: { "@type": "Person", name: issue.author, url: `${SITE}/about` },
            publisher: { "@type": "Organization", name: "GRYT Run Club", url: SITE },
            mainEntityOfPage: url,
            image,
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Newsletter", item: `${SITE}/newsletter` },
              { "@type": "ListItem", position: 2, name: issue.title, item: url },
            ],
          }),
        },
      ],
    };
  },
  component: NewsletterIssuePage,
  notFoundComponent: () => (
    <main className="bg-background text-foreground min-h-screen">
      <SiteNav />
      <div className="max-w-[760px] mx-auto px-6 py-24">
        <h1 className="display-condensed text-4xl uppercase">That issue is not here.</h1>
        <Link
          to="/newsletter"
          className="text-foreground underline underline-offset-4 mt-6 inline-block text-sm font-semibold"
        >
          Back to all newsletter issues
        </Link>
      </div>
      <SiteFooter />
    </main>
  ),
});

function NewsletterIssuePage() {
  const { issue, prevIssue, nextIssue } = Route.useLoaderData();
  const minutes = estimateReadMinutes(issue);
  const url = `${SITE}/newsletter/${issue.slug}`;

  return (
    <main className="bg-background text-foreground min-h-screen">
      <SiteNav />

      <article className="max-w-[760px] mx-auto px-5 sm:px-8 py-12 md:py-16">
        <div className="mb-8">
          <Link
            to="/newsletter"
            className="eyebrow text-foreground/70 hover:text-foreground transition-colors"
          >
            ← All newsletter issues
          </Link>
        </div>

        <header className="pb-8 border-b border-foreground/15">
          <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/70">
            <span className="bg-blue text-ink px-2.5 py-1">{issue.publishedLabel}</span>
            <span>{issue.topic}</span>
            <span>·</span>
            <span>{minutes} min read</span>
            <span>·</span>
            <span>By {issue.author}</span>
          </div>
          <h1 className="display-condensed text-[clamp(38px,6vw,60px)] leading-[0.98] uppercase text-foreground mt-4">
            {issue.title}
          </h1>
          <p className="mt-4 text-[18px] leading-[1.6] text-foreground/80">{issue.summary}</p>
        </header>

        {/* Section 1: This Week's Hard Thing */}
        <section className="mt-10">
          <h2 className="display-condensed text-[26px] md:text-[30px] uppercase text-foreground mb-4">
            This Week&apos;s Hard Thing
          </h2>
          <div className="space-y-4 text-[16px] md:text-[17px] leading-[1.7] text-foreground/85">
            {issue.thisWeeksHardThing.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </section>

        {/* Section 2: Where It Turned */}
        <section className="mt-10">
          <h2 className="display-condensed text-[26px] md:text-[30px] uppercase text-foreground mb-4">
            Where It Turned
          </h2>
          <div className="space-y-4 text-[16px] md:text-[17px] leading-[1.7] text-foreground/85">
            {issue.whereItTurned.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </section>

        {/* Section 3: How to Run It Out */}
        <section className="mt-10">
          <h2 className="display-condensed text-[26px] md:text-[30px] uppercase text-foreground mb-4">
            How to Run It Out
          </h2>
          <div className="bg-[#F5F1EA] border-l-4 border-blue p-5 sm:p-6 space-y-3 text-[15px] md:text-[16px] leading-[1.6] text-ink">
            <p>
              <strong className="uppercase text-xs tracking-[0.1em] block text-ink/75 mb-0.5">
                On a Saturday run
              </strong>
              {issue.howToRunItOut.saturdayRun}
            </p>
            <p>
              <strong className="uppercase text-xs tracking-[0.1em] block text-ink/75 mb-0.5">
                In a workweek
              </strong>
              {issue.howToRunItOut.workweek}
            </p>
            <p>
              <strong className="uppercase text-xs tracking-[0.1em] block text-ink/75 mb-0.5">
                In everyday life
              </strong>
              {issue.howToRunItOut.everydayLife}
            </p>
          </div>
        </section>

        {/* Section 4: This Week's GRYT Challenge */}
        <section className="mt-10">
          <h2 className="display-condensed text-[26px] md:text-[30px] uppercase text-foreground mb-4">
            This Week&apos;s GRYT Challenge
          </h2>
          <div className="border-[1.5px] border-ink bg-white p-5 sm:p-6 text-[16px] md:text-[17px] leading-[1.65] text-ink font-medium">
            {issue.grytChallenge}
          </div>
        </section>

        {/* Section 5: GRYT Club in Motion */}
        <section className="mt-10">
          <h2 className="display-condensed text-[26px] md:text-[30px] uppercase text-foreground mb-4">
            GRYT Club in Motion
          </h2>
          <div className="border border-foreground/20 bg-white p-5 sm:p-6 space-y-2.5 text-[15px] leading-[1.6] text-foreground/85">
            <p>
              <strong className="text-foreground">Schedule:</strong>{" "}
              {issue.clubInMotion.scheduleNote}
            </p>
            <p>
              <strong className="text-foreground">Route:</strong> {issue.clubInMotion.routeNote}
            </p>
            <p>
              <strong className="text-foreground">Pace:</strong> {issue.clubInMotion.paceNote}
            </p>
            <p>
              <strong className="text-foreground">After:</strong> {issue.clubInMotion.afterRun}
            </p>
            <div className="pt-3 flex flex-wrap gap-3">
              <a
                href="/#join"
                className="inline-flex items-center justify-center h-11 px-5 bg-blue text-ink text-xs font-bold uppercase tracking-[0.14em] hover:bg-ink hover:text-white transition-colors"
              >
                RSVP for Saturday
              </a>
              <Link
                to="/calendar"
                className="inline-flex items-center justify-center h-11 px-5 border border-foreground/25 text-xs font-bold uppercase tracking-[0.14em] text-foreground hover:border-ink transition-colors"
              >
                Check the calendar
              </Link>
            </div>
          </div>
        </section>

        {/* Section 6: Run It Forward */}
        <section className="mt-10">
          <h2 className="display-condensed text-[26px] md:text-[30px] uppercase text-foreground mb-4">
            Run It Forward
          </h2>
          <p className="text-[16px] md:text-[17px] leading-[1.7] text-foreground/85">
            {issue.runItForward.closing}
          </p>
          <p className="mt-3 text-[16px] md:text-[17px] leading-[1.7] font-semibold text-foreground">
            {issue.runItForward.replyPrompt}
          </p>

          <BringAFriend />
        </section>

        <ShareButtons url={url} title={`${issue.title} · GRYT Run Club`} />

        {/* Issue navigation */}
        <nav
          aria-label="Issue navigation"
          className="mt-10 pt-6 border-t border-foreground/15 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <div>
            {prevIssue ? (
              <Link
                to="/newsletter/$slug"
                params={{ slug: prevIssue.slug }}
                className="block border border-foreground/15 p-4 hover:border-ink transition-colors"
              >
                <span className="eyebrow text-foreground/65 block mb-1">← Previous issue</span>
                <span className="font-bold text-foreground">{prevIssue.title}</span>
              </Link>
            ) : null}
          </div>
          <div className="sm:text-right">
            {nextIssue ? (
              <Link
                to="/newsletter/$slug"
                params={{ slug: nextIssue.slug }}
                className="block border border-foreground/15 p-4 hover:border-ink transition-colors"
              >
                <span className="eyebrow text-foreground/65 block mb-1">Next issue →</span>
                <span className="font-bold text-foreground">{nextIssue.title}</span>
              </Link>
            ) : null}
          </div>
        </nav>
      </article>

      <SiteFooter />
    </main>
  );
}
