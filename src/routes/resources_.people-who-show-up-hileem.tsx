import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteNav, SiteFooter } from "@/components/site/Chrome";
import { ShareButtons } from "@/components/site/ShareButtons";
import flex from "@/assets/stories/hileem-flex.jpg.asset.json";
import stride from "@/assets/stories/hileem-stride.jpg.asset.json";
import bridge from "@/assets/stories/hileem-bridge.jpg.asset.json";

const SITE = "https://grytrunclub.com";
const URL = `${SITE}/resources/people-who-show-up-hileem`;
const HEADLINE = "Hileem: Running Toward Something Bigger";
const TITLE = `${HEADLINE} · The People Who Show Up · gryt run club`;
const DESCRIPTION =
  "From football to his first marathon in Philadelphia, Hileem of The Playas Club runs to change the trajectory of his community. Day 026 of 100.";
const PUBLISHED = "2026-12-03";
const OG = `${SITE}${flex.url}`;

export const Route = createFileRoute("/resources_/people-who-show-up-hileem")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "article" },
      { property: "og:url", content: URL },
      { property: "og:image", content: OG },
      { property: "article:published_time", content: PUBLISHED },
      { property: "article:section", content: "Community" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
      { name: "twitter:image", content: OG },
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
          publisher: { "@type": "Organization", name: "gryt run club", url: SITE },
          mainEntityOfPage: URL,
          image: OG,
        }),
      },
    ],
  }),
  component: HileemStory,
});

function Photo({ src, alt, caption }: { src: string; alt: string; caption: string }) {
  return (
    <figure className="my-10">
      <img src={src} alt={alt} loading="lazy" className="w-full h-auto border border-foreground/15" />
      <figcaption className="eyebrow text-foreground/70 mt-3">{caption}</figcaption>
    </figure>
  );
}

function HileemStory() {
  return (
    <main className="bg-background text-foreground">
      <SiteNav />
      <article className="px-6 sm:px-12 lg:px-24 py-14 md:py-20 border-b border-foreground/15">
        <div className="max-w-[760px] mx-auto">
          <Link to="/resources" className="eyebrow text-foreground">← All resources</Link>
          <p className="eyebrow text-foreground mt-8 mb-5">DAY 026 / 100 · THE PEOPLE WHO SHOW UP</p>
          <h1 className="display-condensed uppercase text-[clamp(40px,7vw,96px)] leading-[0.95]">
            Hileem: Running Toward Something Bigger
          </h1>
          <p className="mt-5 eyebrow text-foreground/70">The Playas Club</p>

          <figure className="mt-10">
            <img
              src={flex.url}
              alt="Hileem flexing mid-race at the Philadelphia Marathon in a Playas Club Community tank and orange sunglasses"
              className="w-full h-auto border border-foreground/15"
            />
            <figcaption className="eyebrow text-foreground/70 mt-3">Philadelphia Marathon · his first</figcaption>
          </figure>

          <div className="mt-12 space-y-5 text-foreground/85 text-[16px] md:text-[17px] leading-[1.7]">
            <p className="text-lg md:text-xl text-foreground">Some runners chase finish lines. Hileem stopped doing that a while ago.</p>
            <p>"When I realized I was no longer running for a finish line, but toward a better version of myself," he says, running stopped being something he did and became part of who he is. For him it means being disciplined, resilient and intentional. Then it grew bigger than him. His family, The Playas Club, let him turn his own change into a community where others can start theirs.</p>

            <h2 className="text-2xl md:text-3xl font-bold mt-12 mb-2">From the field to the road</h2>
            <p>When his football career ended, Hileem moved into competitive running to get his passion for athletics back. Then he watched too many lives in his community get cut short by the streets, and running started to mean much more than racing.</p>
            <p className="border-l-2 border-blue pl-5 italic text-foreground/90">"I wanted to create a culture where prioritizing physical and mental wellness was celebrated, where people could find community, purpose, and a healthier alternative to the environments we grew up in."</p>
            <p>He's no longer running to prove something to himself. He runs to show other people what's possible when they put their energy into something greater. "I didn't just want to change my life. I wanted to help change the trajectory of my community."</p>

            <Photo src={stride.url} alt="Hileem running beside another marathoner on a tree-lined stretch of the Philadelphia course" caption="Miles in, still moving" />

            <h2 className="text-2xl md:text-3xl font-bold mt-12 mb-2">26.2 on a dislocated ankle</h2>
            <p>His GRYT moment came at the Philadelphia Marathon, his first ever. He finished it with a dislocated ankle.</p>
            <p>"Crossing that finish line was an incredibly emotional experience," he says. "It represented more than completing 26.2 miles; it represented how far I had come in life."</p>
            <p>He's honest about the lesson too. He wouldn't tell anyone to run through a serious injury. What that day taught him was his own determination, where his limits are, and why it matters to respect his body. "That finish line will always hold a special place in my story."</p>

            <Photo src={bridge.url} alt="Hileem leading a pack of runners under a steel bridge on a fall morning in Philadelphia" caption="Under the bridge, out front" />

            <h2 className="text-2xl md:text-3xl font-bold mt-12 mb-2">What GRYT means to Hileem</h2>
            <p className="display-condensed uppercase text-3xl md:text-5xl leading-[1] text-foreground">
              "GRYT is the courage to become everything your circumstances once told you that you <span className="bg-blue px-1">couldn't be.</span>"
            </p>
            <p>To him, GRYT means choosing discipline over comfort, finding purpose in hard times, and believing in yourself when you don't know how things will turn out. You don't measure it in miles, medals or finish times. You measure it by what you've overcome, who you've become, and who you've inspired along the way.</p>
            <p className="text-foreground text-lg md:text-xl font-bold uppercase">Do hard things together.</p>
          </div>

          <div className="mt-14 flex flex-wrap gap-4">
            <Link to="/" hash="join" className="btn-primary">See Saturday's run →</Link>
            <Link to="/resources" className="inline-flex items-center px-6 py-3 text-sm font-bold uppercase tracking-[0.12em] border border-foreground/40 text-foreground hover:border-blue">Back to Resources</Link>
          </div>
        </div>
        <ShareButtons url={URL} title={TITLE} />
      </article>
      <SiteFooter />
    </main>
  );
}
