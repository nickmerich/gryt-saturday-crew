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
    const vh = window.innerHeight;
    const belowFold = els.filter((el) => el.getBoundingClientRect().top >= vh);
    for (const el of belowFold) {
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
    title: "Show up at the lot",
    body: "A few minutes before 7. Most people come alone the first time.",
  },
  {
    Icon: Footprints,
    title: "Walk, jog, or run",
    body: "About 4 miles; turn around sooner or go longer. Out and back.",
  },
  {
    Icon: Coffee,
    title: "Coffee after",
    body: "In the lot. Stay ten minutes or stay an hour.",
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
        <h2 id="first-saturday-title" className="display-condensed text-[clamp(44px,11vw,88px)]">
          How Saturday goes
        </h2>
        <ol className="mt-8 grid border-t-2 border-foreground md:mt-12 md:grid-cols-3">
          {STEPS.map(({ Icon, title, body }) => (
            <li key={title} className="flex min-w-0 gap-4 border-b border-foreground/20 py-6 md:flex-col md:gap-5 md:border-b-0 md:border-l md:px-8 md:py-8 md:first:border-l-0 md:first:pl-0">
              <Icon aria-hidden="true" size={26} strokeWidth={1.75} className="mt-1 shrink-0 text-foreground md:mt-0" />
              <div className="min-w-0">
                <h3 className="display-condensed text-[30px] leading-none md:text-[38px]">{title}</h3>
                <p className="mt-2.5 max-w-[34ch] text-base leading-[1.55] text-foreground/85">{body}</p>
              </div>
            </li>
          ))}
        </ol>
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
      className={`on-dark fixed inset-x-0 bottom-0 z-40 border-t border-paper/20 bg-ink px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-200 ease-[var(--ease-gryt-drawer)] motion-reduce:transition-none md:hidden ${show ? "translate-y-0" : "translate-y-full"}`}
    >
      <a
        href="#join"
        className="flex min-h-12 w-full items-center justify-center bg-blue font-condensed text-lg font-bold uppercase tracking-[0.04em] text-ink active:translate-y-px motion-reduce:active:translate-y-0"
      >
        RSVP this Saturday
      </a>
    </div>
  );
}
