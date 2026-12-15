import { useEffect, useState, type ReactNode } from "react";
import { Coffee, Footprints, MapPin } from "lucide-react";
import { useRegularsLabel } from "@/hooks/useRegularsLabel";
import { INSTAGRAM_LABEL, STRAVA_MEMBERS_LABEL, STRAVA_TOTAL_MILES_LABEL } from "@/lib/club-stats";

/** Marks a block for the scroll-in animation; `useScrollReveal` does the work. */
export function Reveal({ children }: { children: ReactNode }) {
  return <div data-reveal="">{children}</div>;
}

/**
 * Fades blocks in as they scroll into view. Only blocks that start below the
 * screen are hidden, and only after the page is interactive, so the content is
 * always readable without scripts and for visitors who prefer reduced motion.
 */
export function useScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("reveal-in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    for (const el of els) {
      if (el.getBoundingClientRect().top < window.innerHeight) continue;
      el.classList.add("reveal-init");
      io.observe(el);
    }
    // Jumping to a section by link must never land on a hidden block.
    const showAll = () => els.forEach((el) => el.classList.add("reveal-in"));
    window.addEventListener("hashchange", showAll);
    return () => {
      io.disconnect();
      window.removeEventListener("hashchange", showAll);
      els.forEach((el) => el.classList.remove("reveal-init", "reveal-in"));
    };
  }, []);
}

/** Crew numbers, all from src/lib/club-stats.ts and confirmed check-ins. */
export function SocialProofBar() {
  const regulars = useRegularsLabel();
  const stats: Array<[string, string]> = [
    [regulars, "Regulars each Saturday"],
    [STRAVA_MEMBERS_LABEL, "Runners on Strava"],
    [STRAVA_TOTAL_MILES_LABEL, "Club miles on Strava"],
    [INSTAGRAM_LABEL, "Followers on Instagram"],
  ];
  return (
    <section aria-label="GRYT by the numbers" className="border-b border-foreground/15 bg-background text-foreground sm:px-12 lg:px-24">
      <dl className="mx-auto grid max-w-[1180px] grid-cols-2 md:grid-cols-4">
        {stats.map(([value, label], i) => (
          <div
            key={label}
            className={`flex min-w-0 flex-col-reverse gap-2 py-7 pr-4 md:py-10 ${i % 2 === 1 ? "border-l border-foreground/15 pl-5 md:pl-8" : "pl-5 sm:pl-0"} ${i > 1 ? "border-t border-foreground/15 md:border-t-0" : ""} ${i === 2 ? "md:border-l md:pl-8" : ""}`}
          >
            <dt className="eyebrow text-foreground">{label}</dt>
            <dd className="display-condensed text-[clamp(44px,13vw,80px)] leading-none">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const STEPS = [
  {
    Icon: MapPin,
    title: "Show up",
    body: "212 Valley Brook Road, McMurray. 7 AM. Most people come alone. Show up 10 minutes early.",
  },
  {
    Icon: Footprints,
    title: "Run your pace",
    body: "Walk, jog, or run. About 4 miles, out and back. Nobody left behind.",
  },
  {
    Icon: Coffee,
    title: "Coffee + crew after",
    body: "Coffee, water, sometimes fruit in the lot. Stay for 10 minutes or stay for an hour.",
  },
] as const;

export function FirstSaturday() {
  return (
    <section
      id="first"
      aria-labelledby="first-saturday-title"
      className="scroll-mt-[68px] bg-blue-tint px-5 py-14 text-foreground sm:px-12 md:py-20 lg:px-24"
    >
      <div className="mx-auto max-w-[1180px]">
        <p className="eyebrow mb-3 text-foreground">First time</p>
        <h2 id="first-saturday-title" className="display-condensed text-[clamp(44px,11vw,88px)]">
          Your first Saturday
        </h2>
        <ol className="mt-8 grid gap-4 md:mt-12 md:grid-cols-3 md:gap-6">
          {STEPS.map(({ Icon, title, body }, i) => (
            <li key={title} className="relative flex min-w-0 gap-4 border-2 border-foreground bg-background p-5 md:flex-col md:gap-6 md:p-7">
              <span className="flex size-14 shrink-0 items-center justify-center bg-blue text-ink md:size-16">
                <Icon aria-hidden="true" size={28} strokeWidth={1.75} />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-sm font-bold tracking-[0.1em] text-foreground/70">STEP {i + 1}</p>
                <h3 className="display-condensed mt-1 text-[30px] leading-none md:text-[38px]">{title}</h3>
                <p className="mt-2.5 text-base leading-[1.55] text-foreground/85">{body}</p>
              </div>
            </li>
          ))}
        </ol>
        <a href="#join" className="btn-primary mt-8 min-h-14 w-full sm:w-auto">RSVP for Saturday</a>
      </div>
    </section>
  );
}

/** Phone-only RSVP bar. Shows once the hero is off screen, hides while the RSVP form is on screen. */
export function StickyRsvpBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const hero = document.getElementById("top");
    const join = document.getElementById("join");
    if (!hero || !join) return;
    const seen = new Map<Element, boolean>([[hero, true], [join, false]]);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target, e.isIntersecting);
      setShow(!seen.get(hero) && !seen.get(join));
    });
    io.observe(hero);
    io.observe(join);
    return () => io.disconnect();
  }, []);
  return (
    <div
      inert={!show}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-paper/20 bg-ink px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-200 ease-out motion-reduce:transition-none md:hidden ${show ? "translate-y-0" : "translate-y-full"}`}
    >
      <a
        href="#join"
        className="flex min-h-12 w-full items-center justify-center bg-blue font-condensed text-lg font-bold uppercase tracking-[0.04em] text-ink active:translate-y-px"
      >
        RSVP this Saturday
      </a>
    </div>
  );
}
