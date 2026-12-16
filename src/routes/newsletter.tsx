import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteFooter, SiteNav } from "@/components/site/Chrome";
import ogImage from "@/assets/og-playbooks.jpg";
import { captureAttribution, getSignupAttribution } from "@/lib/attribution";
import {
  buildReferralUrl,
  buildSignupPlacement,
  estimateReadMinutes,
  NEWSLETTER_ISSUES,
  NEWSLETTER_PUBLICATION,
  REFERRAL_MILESTONES,
} from "@/lib/newsletter";

const SITE = NEWSLETTER_PUBLICATION.siteUrl;

type SignupStatus = "idle" | "loading" | "done" | "error";

export const Route = createFileRoute("/newsletter")({
  head: () => {
    const title = "Doing Hard Things Together · GRYT Run Club Newsletter";
    const description = NEWSLETTER_PUBLICATION.description;
    const url = `${SITE}/newsletter`;
    const image = `${SITE}${ogImage}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
        { property: "og:site_name", content: "GRYT Run Club" },
        { property: "og:image", content: image },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: image },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: NewsletterHubPage,
});

function NewsletterHubPage() {
  const [email, setEmail] = useState("");
  const [referredBy, setReferredBy] = useState("");
  const [status, setStatus] = useState<SignupStatus>("idle");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [formError, setFormError] = useState("");

  const [referrerName, setReferrerName] = useState("");
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    // First-touch UTM + referrer, same as the homepage signup bar.
    captureAttribution();
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref");
    if (ref && ref.trim()) {
      setReferredBy(ref.trim());
    }
  }, []);

  // Posts to the same Beehiiv-backed endpoint as the homepage signup bar.
  // Beehiiv sends the double opt-in confirmation email. The optional
  // "who sent you" value rides along as the signup's utm_campaign.
  async function handleSubscribe(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "loading") return;
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setStatus("error");
      setFormError("Enter a valid email address.");
      return;
    }

    setStatus("loading");
    setFormError("");
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          source: "newsletter_page",
          ...getSignupAttribution(buildSignupPlacement(referredBy)),
        }),
      });
      const data: { ok?: boolean } = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error("subscribe failed");
      setSubmittedEmail(cleanEmail);
      setStatus("done");
      setEmail("");
    } catch {
      setStatus("error");
      setFormError("Sign-up did not go through. Try again in a minute.");
    }
  }

  const personalReferralUrl = buildReferralUrl(referrerName);

  async function copyReferralLink() {
    try {
      await navigator.clipboard.writeText(personalReferralUrl);
      setCopiedRef(true);
      window.setTimeout(() => setCopiedRef(false), 2200);
    } catch {
      window.prompt("Copy your referral link", personalReferralUrl);
    }
  }

  return (
    <main className="bg-background text-foreground min-h-screen">
      <SiteNav />

      {/* Hero + Subscribe */}
      <section className="border-b border-foreground/15 bg-background">
        <div className="max-w-[1120px] mx-auto px-5 sm:px-8 md:px-12 py-14 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-10 lg:gap-12 items-start">
            <div>
              <p className="eyebrow text-foreground/70 mb-4">
                {NEWSLETTER_PUBLICATION.name} · {NEWSLETTER_PUBLICATION.subtitle}
              </p>
              <h1 className="display-condensed text-[clamp(44px,6.8vw,78px)] leading-[0.94] tracking-[-0.01em] uppercase text-foreground">
                One weekly letter from Saturday morning.
              </h1>
              <p className="mt-5 text-[17px] md:text-[18px] leading-[1.6] text-foreground/80 max-w-[56ch]">
                {NEWSLETTER_PUBLICATION.description} Hosted directly on grytrunclub.com so every
                issue, link, and member story stays owned by the club.
              </p>
              <div className="mt-7 flex flex-wrap gap-3 text-xs font-bold uppercase tracking-[0.12em]">
                <span className="border border-foreground/20 bg-[#F5F1EA] text-ink px-3.5 py-2">
                  Saturdays · 7:00 AM · Montour Trail
                </span>
                <span className="border border-foreground/20 bg-white text-ink px-3.5 py-2">
                  One email per week
                </span>
                <span className="border border-foreground/20 bg-white text-ink px-3.5 py-2">
                  Free · No spam
                </span>
              </div>
            </div>

            {/* Signup box */}
            <div className="border-[1.5px] border-ink bg-[#F5F1EA] p-6 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <p className="eyebrow text-ink">Get the weekly letter</p>
              </div>
              <p className="mt-2 text-sm leading-[1.55] text-ink/80">
                {NEWSLETTER_PUBLICATION.cadence}
              </p>

              {status === "done" ? (
                <div role="status" className="mt-5 border border-ink bg-white p-4">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink">
                    Check your inbox
                  </p>
                  <p className="mt-1.5 text-sm leading-[1.55] text-ink/80">
                    We sent a confirmation link to {submittedEmail}. Click it to start getting the
                    letter. If it is not there in a few minutes, check spam.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                    <a
                      href="/email-status"
                      className="text-xs font-bold uppercase tracking-[0.12em] underline underline-offset-4 text-ink"
                    >
                      Check signup status
                    </a>
                    <button
                      type="button"
                      onClick={() => setStatus("idle")}
                      className="text-xs font-bold uppercase tracking-[0.12em] underline underline-offset-4 text-ink"
                    >
                      Add another email
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="mt-5 space-y-3" noValidate>
                  <div>
                    <label
                      htmlFor="nl-email"
                      className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink/80 mb-1"
                    >
                      Email address
                    </label>
                    <input
                      id="nl-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      aria-invalid={status === "error" && !!formError}
                      className="w-full h-11 px-3.5 bg-white border border-ink/25 text-sm text-ink placeholder:text-ink/45 focus:outline-none focus:border-ink"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="nl-ref"
                      className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink/80 mb-1"
                    >
                      Who sent you? (optional)
                    </label>
                    <input
                      id="nl-ref"
                      type="text"
                      value={referredBy}
                      onChange={(e) => setReferredBy(e.target.value)}
                      placeholder="Friend's name or ref tag"
                      className="w-full h-11 px-3.5 bg-white border border-ink/25 text-sm text-ink placeholder:text-ink/45 focus:outline-none focus:border-ink"
                    />
                  </div>

                  {formError ? (
                    <p role="alert" className="text-xs font-semibold text-red-700">
                      {formError}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="w-full h-12 bg-blue text-ink text-xs font-bold uppercase tracking-[0.14em] hover:bg-ink hover:text-white transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {status === "loading" ? "Joining..." : "Join the list"}
                  </button>
                  <p className="text-[11px] leading-[1.45] text-ink/70">
                    We will email you a link to confirm. Unsubscribe anytime.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Archive */}
      <section className="border-b border-foreground/15">
        <div className="max-w-[1120px] mx-auto px-5 sm:px-8 md:px-12 py-14 md:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="eyebrow text-foreground/70 mb-2">Owned archive</p>
              <h2 className="display-condensed text-[clamp(30px,4vw,44px)] leading-none uppercase">
                Issues
              </h2>
            </div>
            <p className="text-sm text-foreground/70 max-w-[44ch]">
              Every issue publishes on a permanent grytrunclub.com URL instead of a third-party
              subdomain.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {NEWSLETTER_ISSUES.map((issue) => {
              const minutes = estimateReadMinutes(issue);
              return (
                <article
                  key={issue.slug}
                  className="border border-foreground/20 bg-white p-6 sm:p-7 flex flex-col justify-between hover:border-ink transition-colors"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/70">
                      <span className="bg-blue text-ink px-2 py-0.5">{issue.publishedLabel}</span>
                      <span>{issue.topic}</span>
                      <span>·</span>
                      <span>{minutes} min read</span>
                    </div>
                    <h3 className="display-condensed text-[28px] sm:text-[32px] leading-[1.05] uppercase text-ink mt-4">
                      <Link
                        to="/newsletter/$slug"
                        params={{ slug: issue.slug }}
                        className="hover:underline underline-offset-4"
                      >
                        {issue.title}
                      </Link>
                    </h3>
                    <p className="mt-3 text-[15px] leading-[1.6] text-foreground/80">
                      {issue.summary}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-foreground/10 flex items-center justify-between gap-4">
                    <span className="text-xs text-foreground/65">By {issue.author}</span>
                    <Link
                      to="/newsletter/$slug"
                      params={{ slug: issue.slug }}
                      className="text-xs font-bold uppercase tracking-[0.14em] text-ink underline underline-offset-4 hover:opacity-75"
                    >
                      Read issue →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bring Your Crew Referral Hub */}
      <section className="border-b border-foreground/15 bg-[#F5F1EA]">
        <div className="max-w-[1120px] mx-auto px-5 sm:px-8 md:px-12 py-14 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-10 items-start">
            <div>
              <p className="eyebrow text-ink/70 mb-2">Bring your crew</p>
              <h2 className="display-condensed text-[clamp(30px,4vw,44px)] leading-[1.02] uppercase text-ink">
                Invite a friend to the letter and the trail.
              </h2>
              <p className="mt-3 text-[15px] leading-[1.6] text-ink/80 max-w-[50ch]">
                No gimmicky discount codes. Share your personal link with people who should run with
                us on Saturday. When they subscribe through your link, their signup carries your
                name.
              </p>

              <div className="mt-6 border border-ink/20 bg-white p-5">
                <label
                  htmlFor="nl-ref-builder"
                  className="block text-[11px] font-bold uppercase tracking-[0.14em] text-ink/80 mb-2"
                >
                  Create your personal invite link
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    id="nl-ref-builder"
                    type="text"
                    value={referrerName}
                    onChange={(e) => setReferrerName(e.target.value)}
                    placeholder="Your first name or handle"
                    className="flex-1 h-11 px-3.5 bg-[#F5F1EA] border border-ink/25 text-sm text-ink placeholder:text-ink/45 focus:outline-none focus:border-ink"
                  />
                  <button
                    type="button"
                    onClick={copyReferralLink}
                    className="h-11 px-5 bg-ink text-white text-xs font-bold uppercase tracking-[0.14em] hover:bg-blue hover:text-ink transition-colors whitespace-nowrap"
                  >
                    {copiedRef ? "Link copied" : "Copy link"}
                  </button>
                </div>
                <p className="mt-3 text-xs font-mono break-all text-ink/80 bg-[#F5F1EA] px-3 py-2 border border-ink/15">
                  {personalReferralUrl}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {REFERRAL_MILESTONES.map((milestone) => (
                <div key={milestone.count} className="border border-ink/20 bg-white p-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="display-condensed text-[34px] leading-none text-ink">
                      {milestone.count}
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/70">
                      {milestone.label}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-[1.55] text-ink/80">{milestone.reward}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Builder / Studio callout */}
      <section>
        <div className="max-w-[1120px] mx-auto px-5 sm:px-8 md:px-12 py-12 md:py-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="eyebrow text-foreground/70 mb-1.5">Club editor tool</p>
            <h2 className="display-condensed text-[28px] sm:text-[34px] leading-none uppercase text-foreground">
              Weekly Issue Composer
            </h2>
            <p className="mt-2 text-sm leading-[1.6] text-foreground/75 max-w-[54ch]">
              Draft the 6-section weekly issue, check copy against GRYT brand rules, preview the
              email layout, and export send-ready HTML or archive data in one place.
            </p>
          </div>
          <Link
            to="/newsletter/builder"
            className="inline-flex items-center justify-center h-12 px-6 border-[1.5px] border-ink bg-white text-ink text-xs font-bold uppercase tracking-[0.14em] hover:bg-blue transition-colors whitespace-nowrap"
          >
            Open Issue Composer →
          </Link>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
