import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { SiteFooter, SiteNav } from "@/components/site/Chrome";
import {
  checkBrandCopy,
  issueToDraft,
  NEWSLETTER_ISSUES,
  type NewsletterDraft,
  renderNewsletterEmailHtml,
  renderNewsletterTypeScriptSnippet,
  slugifyIssueTitle,
} from "@/lib/newsletter";

const DRAFT_STORAGE_KEY = "gryt_newsletter_builder_draft_v1";

function createBlankDraft(): NewsletterDraft {
  return {
    issueNumber: NEWSLETTER_ISSUES.length + 1,
    title: "",
    subject: "",
    previewText: "",
    topic: "Weekly",
    summary: "",
    thisWeeksHardThing: "",
    whereItTurned: "",
    saturdayRun: "",
    workweek: "",
    everydayLife: "",
    grytChallenge: "",
    scheduleNote:
      "Saturdays at 7:00 AM (check grytrunclub.com/calendar for any updates). Tuesdays at 9:00 PM from Mt. Lebanon Public Library.",
    routeNote: "Montour Trail, 212 Valley Brook Road, McMurray.",
    paceNote:
      "All paces welcome. Walk-run welcome. Free, no membership required, nobody runs alone.",
    afterRun: "Post-run hang and coffee at the trailhead.",
    closing: "",
    replyPrompt: "Hit reply and tell us what hard thing you are taking on this week.",
  };
}

export const Route = createFileRoute("/newsletter_/builder")({
  head: () => ({
    meta: [
      { title: "Weekly Issue Composer · GRYT Run Club Newsletter" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: NewsletterBuilderPage,
});

function NewsletterBuilderPage() {
  const [draft, setDraft] = useState<NewsletterDraft>(() => issueToDraft(NEWSLETTER_ISSUES[0]));
  const [activeTab, setActiveTab] = useState<"preview" | "html" | "archive">("preview");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<NewsletterDraft>;
        setDraft((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage write errors
    }
  }, [draft, hydrated]);

  const combinedText = useMemo(
    () =>
      [
        draft.title,
        draft.subject,
        draft.previewText,
        draft.summary,
        draft.thisWeeksHardThing,
        draft.whereItTurned,
        draft.saturdayRun,
        draft.workweek,
        draft.everydayLife,
        draft.grytChallenge,
        draft.scheduleNote,
        draft.routeNote,
        draft.paceNote,
        draft.afterRun,
        draft.closing,
        draft.replyPrompt,
      ].join("\n"),
    [draft],
  );

  const warnings = useMemo(() => checkBrandCopy(combinedText), [combinedText]);
  const emailHtml = useMemo(() => renderNewsletterEmailHtml(draft), [draft]);
  const archiveSnippet = useMemo(() => renderNewsletterTypeScriptSnippet(draft), [draft]);
  const generatedSlug = useMemo(() => slugifyIssueTitle(draft.title), [draft.title]);

  function updateField<K extends keyof NewsletterDraft>(key: K, value: NewsletterDraft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  async function copyText(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      window.prompt("Copy content", value);
    }
  }

  function downloadHtml() {
    const blob = new Blob([emailHtml], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `gryt-issue-${String(draft.issueNumber).padStart(3, "0")}-${generatedSlug}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  const inputClass =
    "w-full px-3.5 py-2.5 bg-white border border-foreground/25 text-sm text-foreground placeholder:text-foreground/45 focus:outline-none focus:border-ink";
  const labelClass =
    "block text-[11px] font-bold uppercase tracking-[0.12em] text-foreground/75 mb-1.5";

  return (
    <main className="bg-background text-foreground min-h-screen">
      <SiteNav />

      <section className="border-b border-foreground/15 bg-[#F5F1EA]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 md:px-12 py-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Link
                to="/newsletter"
                className="eyebrow text-ink/70 hover:text-ink transition-colors inline-block mb-3"
              >
                ← Back to newsletter archive
              </Link>
              <h1 className="display-condensed text-[clamp(34px,5vw,52px)] leading-[0.96] uppercase text-ink">
                Weekly Issue Composer
              </h1>
              <p className="mt-2 text-sm sm:text-[15px] leading-[1.6] text-ink/80 max-w-[62ch]">
                Replaces the manual 13-block Beehiiv paste kit. Draft once, check against GRYT brand
                rules, and export send-ready Email HTML plus the owned archive entry. Drafts
                autosave in your browser.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {NEWSLETTER_ISSUES.map((issue) => (
                <button
                  key={issue.slug}
                  type="button"
                  onClick={() => setDraft(issueToDraft(issue))}
                  className="h-10 px-3.5 border border-ink/30 bg-white text-ink text-[11px] font-bold uppercase tracking-[0.12em] hover:bg-blue transition-colors"
                >
                  Load {issue.publishedLabel}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setDraft(createBlankDraft())}
                className="h-10 px-3.5 border border-ink bg-ink text-white text-[11px] font-bold uppercase tracking-[0.12em] hover:bg-blue hover:text-ink transition-colors"
              >
                New blank issue
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 md:px-12 py-10">
        {/* Brand check banner */}
        <div
          className={`mb-8 border p-4 ${
            warnings.length === 0
              ? "border-ink/20 bg-white"
              : "border-red-700/40 bg-red-50 text-red-950"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-[0.14em]">
              {warnings.length === 0
                ? "Brand check passed: no em dashes, no emojis, no unapproved claims"
                : `Brand check flagged ${warnings.length} item${warnings.length === 1 ? "" : "s"}`}
            </p>
            <span className="text-xs font-mono text-foreground/70">
              Archive URL: /newsletter/{generatedSlug}
            </span>
          </div>
          {warnings.length > 0 ? (
            <ul className="mt-2.5 space-y-1 text-sm list-disc pl-5">
              {warnings.map((w) => (
                <li key={w.rule}>{w.message}</li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-8 items-start">
          {/* Left column: 6-section editor */}
          <div className="space-y-6">
            <div className="border border-foreground/20 bg-white p-5 sm:p-6 space-y-4">
              <h2 className="display-condensed text-2xl uppercase text-ink">Issue Header</h2>
              <div className="grid grid-cols-1 sm:grid-cols-[120px_minmax(0,1fr)] gap-4">
                <div>
                  <label htmlFor="ed-num" className={labelClass}>
                    Issue #
                  </label>
                  <input
                    id="ed-num"
                    type="number"
                    min={1}
                    value={draft.issueNumber}
                    onChange={(e) =>
                      updateField("issueNumber", Math.max(1, Number(e.target.value) || 1))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="ed-topic" className={labelClass}>
                    Topic label
                  </label>
                  <input
                    id="ed-topic"
                    type="text"
                    value={draft.topic}
                    onChange={(e) => updateField("topic", e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="ed-title" className={labelClass}>
                  Headline
                </label>
                <input
                  id="ed-title"
                  type="text"
                  value={draft.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ed-subject" className={labelClass}>
                  Email subject line
                </label>
                <input
                  id="ed-subject"
                  type="text"
                  value={draft.subject}
                  onChange={(e) => updateField("subject", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ed-preview" className={labelClass}>
                  Preview text
                </label>
                <input
                  id="ed-preview"
                  type="text"
                  value={draft.previewText}
                  onChange={(e) => updateField("previewText", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ed-summary" className={labelClass}>
                  Archive summary
                </label>
                <textarea
                  id="ed-summary"
                  rows={2}
                  value={draft.summary}
                  onChange={(e) => updateField("summary", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="border border-foreground/20 bg-white p-5 sm:p-6 space-y-4">
              <h2 className="display-condensed text-2xl uppercase text-ink">
                1. This Week&apos;s Hard Thing & 2. Where It Turned
              </h2>
              <div>
                <label htmlFor="ed-hard" className={labelClass}>
                  This Week&apos;s Hard Thing (separate paragraphs with a blank line)
                </label>
                <textarea
                  id="ed-hard"
                  rows={5}
                  value={draft.thisWeeksHardThing}
                  onChange={(e) => updateField("thisWeeksHardThing", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ed-turned" className={labelClass}>
                  Where It Turned
                </label>
                <textarea
                  id="ed-turned"
                  rows={5}
                  value={draft.whereItTurned}
                  onChange={(e) => updateField("whereItTurned", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="border border-foreground/20 bg-white p-5 sm:p-6 space-y-4">
              <h2 className="display-condensed text-2xl uppercase text-ink">
                3. How to Run It Out & 4. GRYT Challenge
              </h2>
              <div>
                <label htmlFor="ed-sat" className={labelClass}>
                  On a Saturday run
                </label>
                <input
                  id="ed-sat"
                  type="text"
                  value={draft.saturdayRun}
                  onChange={(e) => updateField("saturdayRun", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ed-work" className={labelClass}>
                  In a workweek
                </label>
                <input
                  id="ed-work"
                  type="text"
                  value={draft.workweek}
                  onChange={(e) => updateField("workweek", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ed-life" className={labelClass}>
                  In everyday life
                </label>
                <input
                  id="ed-life"
                  type="text"
                  value={draft.everydayLife}
                  onChange={(e) => updateField("everydayLife", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ed-challenge" className={labelClass}>
                  This Week&apos;s GRYT Challenge
                </label>
                <textarea
                  id="ed-challenge"
                  rows={3}
                  value={draft.grytChallenge}
                  onChange={(e) => updateField("grytChallenge", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="border border-foreground/20 bg-white p-5 sm:p-6 space-y-4">
              <h2 className="display-condensed text-2xl uppercase text-ink">
                5. Club in Motion & 6. Run It Forward
              </h2>
              <div>
                <label htmlFor="ed-schedule" className={labelClass}>
                  Schedule note
                </label>
                <input
                  id="ed-schedule"
                  type="text"
                  value={draft.scheduleNote}
                  onChange={(e) => updateField("scheduleNote", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ed-route" className={labelClass}>
                  Route note
                </label>
                <input
                  id="ed-route"
                  type="text"
                  value={draft.routeNote}
                  onChange={(e) => updateField("routeNote", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ed-pace" className={labelClass}>
                  Pace note
                </label>
                <input
                  id="ed-pace"
                  type="text"
                  value={draft.paceNote}
                  onChange={(e) => updateField("paceNote", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ed-after" className={labelClass}>
                  After the run
                </label>
                <input
                  id="ed-after"
                  type="text"
                  value={draft.afterRun}
                  onChange={(e) => updateField("afterRun", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ed-closing" className={labelClass}>
                  Closing note
                </label>
                <textarea
                  id="ed-closing"
                  rows={2}
                  value={draft.closing}
                  onChange={(e) => updateField("closing", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ed-reply" className={labelClass}>
                  Reply prompt
                </label>
                <input
                  id="ed-reply"
                  type="text"
                  value={draft.replyPrompt}
                  onChange={(e) => updateField("replyPrompt", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Right column: Live preview & export */}
          <div className="lg:sticky lg:top-[84px] border border-foreground/20 bg-white">
            <div className="border-b border-foreground/15 p-4 flex flex-wrap items-center justify-between gap-3 bg-[#F5F1EA]">
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Output format">
                {(
                  [
                    { id: "preview", label: "Email Preview" },
                    { id: "html", label: "Email HTML" },
                    { id: "archive", label: "Archive Entry" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`h-9 px-3.5 text-[11px] font-bold uppercase tracking-[0.12em] border transition-colors ${
                      activeTab === tab.id
                        ? "border-ink bg-ink text-white"
                        : "border-ink/25 bg-white text-ink hover:border-ink"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => copyText("html", emailHtml)}
                  className="h-9 px-3.5 bg-blue text-ink text-[11px] font-bold uppercase tracking-[0.12em] hover:bg-ink hover:text-white transition-colors"
                >
                  {copiedKey === "html" ? "HTML copied" : "Copy HTML"}
                </button>
                <button
                  type="button"
                  onClick={downloadHtml}
                  className="h-9 px-3.5 border border-ink bg-white text-ink text-[11px] font-bold uppercase tracking-[0.12em] hover:bg-ink hover:text-white transition-colors"
                >
                  Download .html
                </button>
              </div>
            </div>

            {activeTab === "preview" ? (
              <div className="p-4 sm:p-5 bg-[#F5F1EA]">
                <div className="mx-auto max-w-[600px] bg-white border border-[#D9D2C5] text-[#0B0B0B]">
                  <div className="bg-[#0B0B0B] px-6 py-6 border-b-4 border-[#89CFF0]">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#89CFF0]">
                      GRYT RUN CLUB · ISSUE {String(draft.issueNumber).padStart(3, "0")}
                    </p>
                    <h3 className="display-condensed text-[28px] sm:text-[32px] leading-[1.04] uppercase text-white mt-2">
                      {draft.title || "Doing Hard Things Together"}
                    </h3>
                    <p className="mt-2 text-sm leading-[1.5] text-[#F5F1EA]">{draft.previewText}</p>
                  </div>
                  <div className="p-6 space-y-6 text-sm leading-[1.65] text-[#111111]">
                    <div>
                      <h4 className="display-condensed text-lg uppercase text-[#0B0B0B] mb-2">
                        This Week&apos;s Hard Thing
                      </h4>
                      <div className="space-y-3">
                        {draft.thisWeeksHardThing
                          .split(/\n{2,}/)
                          .map((p) => p.trim())
                          .filter(Boolean)
                          .map((p, idx) => (
                            <p key={idx}>{p}</p>
                          ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="display-condensed text-lg uppercase text-[#0B0B0B] mb-2">
                        Where It Turned
                      </h4>
                      <div className="space-y-3">
                        {draft.whereItTurned
                          .split(/\n{2,}/)
                          .map((p) => p.trim())
                          .filter(Boolean)
                          .map((p, idx) => (
                            <p key={idx}>{p}</p>
                          ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="display-condensed text-lg uppercase text-[#0B0B0B] mb-2">
                        How to Run It Out
                      </h4>
                      <div className="bg-[#F5F1EA] border-l-4 border-[#89CFF0] p-4 space-y-2 text-[#0B0B0B]">
                        <p>
                          <strong>On a Saturday run:</strong> {draft.saturdayRun}
                        </p>
                        <p>
                          <strong>In a workweek:</strong> {draft.workweek}
                        </p>
                        <p>
                          <strong>In everyday life:</strong> {draft.everydayLife}
                        </p>
                      </div>
                    </div>

                    <div>
                      <h4 className="display-condensed text-lg uppercase text-[#0B0B0B] mb-2">
                        This Week&apos;s GRYT Challenge
                      </h4>
                      <p className="border border-[#0B0B0B] p-4 text-[#0B0B0B]">
                        {draft.grytChallenge}
                      </p>
                    </div>

                    <div>
                      <h4 className="display-condensed text-lg uppercase text-[#0B0B0B] mb-2">
                        GRYT Club in Motion
                      </h4>
                      <div className="space-y-1.5">
                        <p>
                          <strong>Schedule:</strong> {draft.scheduleNote}
                        </p>
                        <p>
                          <strong>Route:</strong> {draft.routeNote}
                        </p>
                        <p>
                          <strong>Pace:</strong> {draft.paceNote}
                        </p>
                        <p>
                          <strong>After:</strong> {draft.afterRun}
                        </p>
                      </div>
                      <div className="mt-4">
                        <span className="inline-block bg-[#89CFF0] text-[#0B0B0B] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em]">
                          RSVP for Saturday at grytrunclub.com
                        </span>
                      </div>
                    </div>

                    <div>
                      <h4 className="display-condensed text-lg uppercase text-[#0B0B0B] mb-2">
                        Run It Forward
                      </h4>
                      <p>{draft.closing}</p>
                      <p className="mt-2 font-semibold text-[#0B0B0B]">{draft.replyPrompt}</p>
                    </div>
                  </div>
                  <div className="px-6 py-4 bg-[#F5F1EA] border-t border-[#D9D2C5] text-xs text-[#4A4A4A]">
                    <p className="font-bold uppercase tracking-[0.1em] text-[#0B0B0B]">
                      GRYT Run Club · Do Hard Things Together
                    </p>
                    <p className="mt-1 break-all">
                      Read online: https://grytrunclub.com/newsletter/{generatedSlug}
                    </p>
                  </div>
                </div>
              </div>
            ) : null}

            {activeTab === "html" ? (
              <div className="p-4">
                <p className="text-xs text-foreground/70 mb-3">
                  Table-safe inline HTML ready to paste into Resend, Beehiiv, or any email sender.
                </p>
                <pre className="text-xs font-mono bg-[#F5F1EA] border border-foreground/15 p-4 overflow-auto max-h-[700px] whitespace-pre-wrap break-all">
                  {emailHtml}
                </pre>
              </div>
            ) : null}

            {activeTab === "archive" ? (
              <div className="p-4">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <p className="text-xs text-foreground/70">
                    Add this object to <code className="font-mono">NEWSLETTER_ISSUES</code> in{" "}
                    <code className="font-mono">src/lib/newsletter.ts</code> to publish to the
                    archive.
                  </p>
                  <button
                    type="button"
                    onClick={() => copyText("archive", archiveSnippet)}
                    className="h-8 px-3 border border-ink text-[11px] font-bold uppercase tracking-[0.12em] hover:bg-blue transition-colors whitespace-nowrap"
                  >
                    {copiedKey === "archive" ? "Copied" : "Copy JSON"}
                  </button>
                </div>
                <pre className="text-xs font-mono bg-[#F5F1EA] border border-foreground/15 p-4 overflow-auto max-h-[700px] whitespace-pre-wrap">
                  {archiveSnippet}
                </pre>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
