import { GrytBear, GrytBrand } from "./BrandMarks";
import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { submitRecommendation } from "@/lib/recommendations.functions";
import insuranceAsset from "@/assets/certificate-of-insurance.pdf.asset.json";
import { chromeHref } from "@/lib/site-chrome";
import { nyNow } from "@/lib/run-schedule";

const STRAVA_CLUB = "https://www.strava.com/clubs/1708552";

export function MonogramG({ className = "" }: { className?: string }) {
  return <GrytBear className={className} />;
}

export function MissionStamp({
  size = "md",
  align = "left",
  className = "",
}: {
  size?: "sm" | "md" | "lg";
  align?: "left" | "center";
  className?: string;
}) {
  const scale =
    size === "lg"
      ? "text-[clamp(40px,5.6vw,72px)]"
      : size === "md"
      ? "text-[clamp(24px,2.6vw,36px)]"
      : "text-[15px]";
  const alignCls =
    align === "center" ? "items-center text-center" : "items-start text-left";
  return (
    <div
      className={`display-condensed inline-flex flex-col leading-[0.92] ${alignCls} ${scale} ${className}`}
      aria-label="Do hard things together"
    >
      <span>Do hard</span>
      <span>things</span>
      <span className="relative inline-block">
        together.
        <span
          className="absolute left-[-2px] right-[-2px] -bottom-[0.14em] h-[0.1em] bg-blue"
          style={{ transform: "skewX(-8deg)" }}
          aria-hidden
        />
      </span>
    </div>
  );
}

const NAV_LINKS: Array<{ href: string; label: string }> = [
  { href: "/#details", label: "Let's Run" },
  { href: "/#first", label: "Start Here" },
  { href: "/calendar", label: "Calendar" },
  { href: "/resources", label: "Learn" },
  { href: "/races", label: "Races" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/shop", label: "Shop" },
];

/** `stickyBar` hides the header RSVP button on phones where the page already has a sticky RSVP bar. */
export function SiteNav({ stickyBar = false }: { stickyBar?: boolean } = {}) {
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState("");
  const homeRef = useRef<HTMLAnchorElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  useEffect(() => setHere(window.location.pathname), []);
  // Escape closes the open mobile menu and returns focus to its button.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    // At xl the compact controls disappear. Don't reopen a stale menu on resize.
    const desktop = window.matchMedia("(min-width: 80rem)");
    const onBreakpoint = () => {
      if (!desktop.matches) return;
      const active = document.activeElement;
      setOpen(false);
      if (active === document.body || active === toggleRef.current || active?.closest("#site-mobile-nav")) {
        homeRef.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onBreakpoint);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onBreakpoint);
    };
  }, [open]);
  const isCurrent = (href: string) =>
    !href.includes("#") && (here === href || (href !== "/" && here.startsWith(`${href}/`)));
  const to = (href: string) => chromeHref(here, href);
  return (
    <>
    <nav
      aria-label="Main"
      className="sticky top-0 z-50 bg-background border-b border-foreground/15"
      onBlur={(event) => {
        // Tabbing past the last link must not leave the next focus target under the panel.
        if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <a className="skip-link" href="#gryt-content" onClick={() => setOpen(false)}>Skip to content</a>
      <div className="flex items-center justify-between gap-2 sm:gap-4 wrap h-[68px]">
        <a ref={homeRef} href={to("/")} className="flex shrink-0 min-h-11 items-center gap-2" aria-label="GRYT Run Club home" onClick={() => setOpen(false)}>
          <GrytBrand />
        </a>
        <div className="hidden xl:flex items-center gap-7">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={to(l.href)}
              aria-current={isCurrent(l.href) ? "page" : undefined}
              className={`inline-flex min-h-11 min-w-11 items-center justify-center text-[15px] font-semibold transition-colors hover:text-foreground hover:underline underline-offset-4 ${
                isCurrent(l.href) ? "text-foreground underline decoration-blue decoration-2" : "text-foreground/80"
              }`}
            >
              {l.label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <a
            href={to("/#join")}
            onClick={() => setOpen(false)}
            className={`${stickyBar ? "hidden md:inline-flex" : "inline-flex"} min-h-11 items-center justify-center text-center active:translate-y-px motion-reduce:active:translate-y-0 bg-blue text-ink w-28 px-2 py-1 min-[25rem]:w-auto min-[25rem]:px-4 min-[25rem]:py-3 min-[25rem]:whitespace-nowrap sm:px-5 text-xs font-bold uppercase tracking-[0.1em] hover:bg-foreground hover:text-background transition-colors`}
            style={{ fontFamily: "var(--font-body)" }}
          >
            RSVP This Saturday
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="xl:hidden inline-flex flex-col justify-center items-center h-11 w-11 border border-foreground/25 text-foreground hover:border-ink hover:bg-blue-tint transition-colors *:ease-[var(--ease-gryt-out)] motion-reduce:*:transition-none"
            aria-expanded={open}
            aria-controls="site-mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true" className={`block h-[2px] w-5 bg-current transition-transform ${open ? "translate-y-[5px] rotate-45" : ""}`} />
            <span aria-hidden="true" className={`block h-[2px] w-5 bg-current mt-1 transition-opacity ${open ? "opacity-0" : ""}`} />
            <span aria-hidden="true" className={`block h-[2px] w-5 bg-current mt-1 transition-transform ${open ? "-translate-y-[5px] -rotate-45" : ""}`} />
          </button>
        </div>
      </div>
      {open ? (
        <div id="site-mobile-nav" className="absolute inset-x-0 top-full xl:hidden max-h-[calc(100dvh-69px)] overflow-y-auto scroll-py-1 border-y border-foreground/15 bg-background pt-1 pb-6">
          <ul className="wrap flex flex-col">
            {NAV_LINKS.map((l) => (
              <li key={l.href} className="border-b border-foreground/10">
                <a
                  href={to(l.href)}
                  onClick={() => setOpen(false)}
                  aria-current={isCurrent(l.href) ? "page" : undefined}
                  className={`block py-4 text-[17px] font-bold ${isCurrent(l.href) ? "underline decoration-blue decoration-2 underline-offset-4" : ""}`}
                >
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href={STRAVA_CLUB}
                onClick={() => setOpen(false)}
                target="_blank"
                rel="noopener noreferrer"
                className="block py-4 text-[15px] text-foreground/70"
              >
                Join the Strava club ↗
              </a>
            </li>
          </ul>
        </div>
      ) : null}
    </nav>
    <div id="gryt-content" tabIndex={-1} className="scroll-mt-[69px]" />
    </>
  );
}

/** Idea box. It writes a suggestion through submitRecommendation; lives on /about. */
export function RecommendationsBar() {
  const submitRec = useServerFn(submitRecommendation);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [custom, setCustom] = useState("");

  const pills = [
    { label: "I want merch!", category: "merch" },
    { label: "Run longer", category: "distance" },
    { label: "Different route", category: "route" },
    { label: "Post-run coffee", category: "social" },
    { label: "Bring-a-friend promo", category: "growth" },
    { label: "Trail cleanup day", category: "event" },
    { label: "Earlier start", category: "time" },
    { label: "Later start", category: "time" },
  ];

  async function send(category: string, message: string) {
    setSubmitting(true);
    setError(null);
    try {
      await submitRec({ data: { category, message } });
      setDone(true);
    } catch (e: any) {
      setError(e?.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div role="status" className="border-t border-foreground/15 pt-10 pb-2">
        <p className="text-base font-semibold text-foreground">Thanks. We got it.</p>
        <p className="text-sm text-foreground/70 mt-2">
          Nick and Laura read every suggestion.
        </p>
      </div>
    );
  }

  return (
    <div className="border-t border-foreground/15 pt-10 pb-2">
      <h2 className="font-condensed text-3xl font-bold uppercase leading-none mb-5">What should we do next?</h2>
      <div className="flex flex-wrap gap-2.5 mb-4">
        {pills.map((p) => (
          <button
            key={p.label}
            disabled={submitting}
            onClick={() => send(p.category, p.label)}
            className="active:translate-y-px motion-reduce:active:translate-y-0 inline-flex min-h-11 items-center px-3.5 py-2 text-sm font-medium border border-foreground/25 text-foreground/90 hover:bg-blue hover:text-ink hover:border-blue transition-colors disabled:opacity-40"
          >
            {p.label}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const msg = custom.trim();
          if (!msg) return;
          send("other", msg);
        }}
        className="flex gap-3 flex-wrap items-end"
      >
        <div className="flex-1 min-w-[240px]">
          <label
            htmlFor="rec-custom"
            className="block text-sm font-semibold text-foreground mb-1.5"
          >
            Or write your own
          </label>
          <input
            id="rec-custom"
            type="text"
            maxLength={500}
            required
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="I wish we had..."
            className="min-h-11 w-full bg-transparent border-0 border-b-2 border-n-500 text-foreground placeholder:text-n-500 pb-2 pt-1 text-base focus:border-ink transition-colors"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="btn-primary disabled:cursor-wait disabled:opacity-60"
        >
          {submitting ? "Sending..." : "Send idea"}
        </button>
      </form>
      {error && <p role="alert" className="text-sm text-red-800 mt-3">{error}</p>}
    </div>
  );
}

/** `stickyBarSpace` leaves room on phones for the homepage's sticky RSVP bar. */
export function SiteFooter({ stickyBarSpace = false }: { stickyBarSpace?: boolean } = {}) {
  const [here, setHere] = useState("");
  useEffect(() => setHere(window.location.pathname), []);
  const linkCls = "inline-flex min-h-11 items-center py-1 text-[15px] leading-tight font-medium text-foreground underline-offset-4 hover:underline";
  const headCls = "mb-2 text-sm font-bold text-foreground";
  return (
    <footer className={`border-t-4 border-blue bg-background pt-14 text-foreground md:pb-16 md:pt-20 ${stickyBarSpace ? "pb-28" : "pb-14"}`}>
      <div className="wrap">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 border-b border-foreground/15 pb-12 lg:grid-cols-[minmax(13rem,1.3fr)_repeat(4,minmax(0,1fr))] md:gap-8">
          <div className="col-span-2 min-w-0 lg:col-span-1">
            <div><GrytBrand size="footer" /></div>
            <MissionStamp size="md" align="left" className="mt-6 text-foreground" />
            <p className="mt-6 max-w-[340px] text-sm leading-[1.6] text-foreground/75">
              Pittsburgh, PA. Saturdays at 7 AM at 212 Valley Brook Road, McMurray, PA 15317, on the Montour/Peters Trail.
            </p>
            <p className="mt-3 max-w-[340px] text-sm leading-[1.6] text-foreground/75">
              Built for Pittsburgh runners, South Hills parents, former athletes, and anyone trying to get consistent again.
            </p>
            <a href={chromeHref(here, "/#join")} className="btn-primary mt-6 min-h-12">RSVP for Saturday</a>
            <p className="mt-6 text-sm leading-[1.6] text-foreground/75">
              Questions? <a href="mailto:nick@grytrunclub.com" className="text-foreground underline underline-offset-2">nick@grytrunclub.com</a>.
            </p>
          </div>
          <nav aria-label="Follow GRYT" className="flex min-w-0 flex-col">
            <h2 className={headCls}>Follow</h2>
            <a href="https://www.instagram.com/grytrunclub/" target="_blank" rel="noopener noreferrer" className={linkCls}>Instagram</a>
            <a href={STRAVA_CLUB} target="_blank" rel="noopener noreferrer" className={linkCls}>Strava</a>
            <a href={STRAVA_CLUB} target="_blank" rel="noopener noreferrer" className={linkCls}>Group Message</a>
            <a href="https://www.facebook.com/profile.php?id=61591393315472" target="_blank" rel="noopener noreferrer" className={linkCls}>Facebook</a>
            <Link to="/review" className={linkCls}>Leave a review</Link>
          </nav>
          <nav aria-label="The run" className="flex min-w-0 flex-col">
            <h2 className={headCls}>The run</h2>
            <a href="/faq" className={linkCls}>FAQ</a>
            <a href="/calendar" className={linkCls}>Calendar</a>
            <a href="/races" className={linkCls}>Races</a>
            <a href="/runs" className={linkCls}>Run reports</a>
            <a href="/milestones" className={linkCls}>Milestone Club</a>
            <a href="/resources" className={linkCls}>Resources</a>
          </nav>
          <nav aria-label="GRYT, partners and shop" className="flex min-w-0 flex-col">
            <h2 className={headCls}>GRYT</h2>
            <a href="/about" className={linkCls}>About</a>
            <a href="/press" className={linkCls}>Press</a>
            <Link to="/partners" hash="become-a-partner" className={linkCls}>Partner with GRYT</Link>
            <Link to="/partners" className={linkCls}>Partners</Link>
            <Link to="/shop/pittsburgh-cap" className={linkCls}>The Pittsburgh GRYT Hat</Link>
            <a href="/shop" className={linkCls}>Shop</a>
          </nav>
          <nav aria-label="Policies" className="flex min-w-0 flex-col">
            <h2 className={headCls}>Policies</h2>
            <Link to="/privacy" className={linkCls}>Privacy</Link>
            <Link to="/terms" className={linkCls}>Terms</Link>
            <a href="/terms#sms" className={linkCls}>Text terms</a>
            <a href={insuranceAsset.url} target="_blank" rel="noopener noreferrer" className={linkCls}>Proof of Insurance</a>
            <p className="mt-2 text-sm leading-[1.6] text-foreground/75">
              GRYT Run Club carries general liability insurance.
            </p>
          </nav>
        </div>
        <div className="flex justify-between gap-4 pt-8 flex-wrap text-sm text-foreground/70">
          <span>
            {/* Remount the year after hydration so an older prerender cannot leave stale text. */}
            © <span key={here} suppressHydrationWarning>{nyNow().getFullYear()}</span> GRYT Run Club. All rights reserved.
          </span>
          <span>Built by Laura & Nick Merich.</span>
        </div>
        <div className="pt-3 text-sm text-foreground/75">
          Designed, written, and shipped by{" "}
          <a
            href="https://nick.pop.site"
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground/75 hover:text-foreground underline underline-offset-2 decoration-foreground/20 hover:decoration-blue transition-colors"
          >
            Nick Merich
          </a>
          .
        </div>
        <p className="pt-3 text-sm leading-relaxed text-foreground/70">
          Executive produced by C.Y. Lee,{" "}
          <a
            href="https://www.musicnerd.xyz/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            Music Nerd
          </a>
        </p>
      </div>
    </footer>
  );
}
