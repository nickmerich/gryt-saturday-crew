// Owned newsletter archive data, brand copy guardrails, and email HTML exporter
// for "Doing Hard Things Together" (GRYT Run Club).
//
// Static/file-backed by design: issues live in git alongside the site so GRYT
// owns every archive URL on grytrunclub.com without a paid newsletter host.
// Subscriber persistence is intentionally NOT wired to production Supabase yet;
// see the PR description for the proposed newsletter_subscribers migration.

export interface NewsletterIssue {
  slug: string;
  issueNumber: number;
  title: string;
  subject: string;
  previewText: string;
  /** "pilot" indicates a starter issue ready for Nick's first send; "published" is for sent issues. */
  status: "pilot" | "published";
  /** Honest display label (never invent a sent date). */
  publishedLabel: string;
  author: string;
  topic: string;
  summary: string;
  thisWeeksHardThing: string[];
  whereItTurned: string[];
  howToRunItOut: {
    saturdayRun: string;
    workweek: string;
    everydayLife: string;
  };
  grytChallenge: string;
  clubInMotion: {
    scheduleNote: string;
    routeNote: string;
    paceNote: string;
    afterRun: string;
  };
  runItForward: {
    closing: string;
    replyPrompt: string;
  };
}

export interface NewsletterDraft {
  issueNumber: number;
  title: string;
  subject: string;
  previewText: string;
  topic: string;
  summary: string;
  thisWeeksHardThing: string;
  whereItTurned: string;
  saturdayRun: string;
  workweek: string;
  everydayLife: string;
  grytChallenge: string;
  scheduleNote: string;
  routeNote: string;
  paceNote: string;
  afterRun: string;
  closing: string;
  replyPrompt: string;
}

export interface BrandCopyWarning {
  rule: string;
  message: string;
}

export interface ReferralMilestone {
  count: number;
  label: string;
  reward: string;
}

export const NEWSLETTER_PUBLICATION = {
  name: "Doing Hard Things Together",
  subtitle: "Presented by GRYT Run Club",
  headline: "For people doing hard things together.",
  description:
    "A weekly note from GRYT Run Club with Saturday stories, member moments, and one hard rep for the week.",
  cadence: "One email per week. One real story. One challenge before Saturday.",
  siteUrl: "https://grytrunclub.com",
} as const;

export const REFERRAL_MILESTONES: readonly ReferralMilestone[] = [
  {
    count: 1,
    label: "First invite",
    reward: "Named shoutout in the next weekly letter and community notes.",
  },
  {
    count: 3,
    label: "Connector",
    reward: "Connector mention plus coffee with Nick after a Saturday run.",
  },
  {
    count: 5,
    label: "Crew builder",
    reward: "GRYT sticker, card, or patch handed out in person at the trailhead.",
  },
  {
    count: 10,
    label: "Connector of the Month",
    reward: "Dedicated Connector of the Month feature in Doing Hard Things Together.",
  },
] as const;

// Starter issues grounded strictly in approved public claims from
// GRYT Brand Guidelines and grytrunclub.com. No invented dates, counts, or quotes.
export const NEWSLETTER_ISSUES: readonly NewsletterIssue[] = [
  {
    slug: "why-saturday-needed-a-home",
    issueNumber: 1,
    title: "Why Saturday Needed a Home",
    subject: "Saturday needed a home",
    previewText: "Usually 10 to 15 of us on the Montour Trail, home by 8, nobody left behind.",
    status: "pilot",
    publishedLabel: "Pilot Issue 001",
    author: "Nick Merich",
    topic: "Origin",
    summary:
      "Why we built a free Saturday run club in the South Hills of Pittsburgh around one simple promise: all paces belong, and nobody runs alone.",
    thisWeeksHardThing: [
      "Most people do not quit running because they hate moving. They quit because showing up alone at 7:00 AM is a quiet argument you can lose before your shoes are tied.",
      "That is why GRYT Run Club meets on Saturdays on the Montour Trail at 212 Valley Brook Road in McMurray. It is usually 10 to 15 of us at the lot, mostly parents trying to get real miles in and still be home by 8.",
    ],
    whereItTurned: [
      "The easy path would have been another casual social post that disappears in 24 hours. The harder choice was locking in a weekly ritual people can count on every Saturday, rain or cold, fast or walk-run.",
      "Our number-one rule is simple: leave no one behind. When you know someone is waiting for you at the trailhead, the alarm feels different.",
    ],
    howToRunItOut: {
      saturdayRun: "Introduce yourself to one runner you have not met yet before we roll out.",
      workweek: "Put one hard rep on the calendar with another person so it does not slide.",
      everydayLife: "Keep the promise you made to yourself when it would be easier to skip.",
    },
    grytChallenge:
      "Text one friend who has been talking about getting back into running and tell them: Come Saturday. I will stay with you.",
    clubInMotion: {
      scheduleNote:
        "Saturdays at 7:00 AM (check grytrunclub.com/calendar for any holiday or weather updates). Tuesdays at 9:00 PM from Mt. Lebanon Public Library.",
      routeNote:
        "Montour Trail, 212 Valley Brook Road, McMurray. Out-and-back options for 3 miles, 5 miles, or 10K.",
      paceNote:
        "All paces welcome. Walk-run welcome. Free, no membership required, nobody runs alone.",
      afterRun: "Post-run hang and coffee after we wrap at the trailhead.",
    },
    runItForward: {
      closing:
        "This letter is not a generic fitness blast. It is the weekly story layer for the people who keep showing up together.",
      replyPrompt: "Hit reply and tell us what hard thing you are taking on this week.",
    },
  },
  {
    slug: "music-miles-and-showing-up",
    issueNumber: 2,
    title: "Music, Miles, and Showing Up",
    subject: "What happens when music and running share the same morning",
    previewText: "From a free 5K in Takoma Park with 98 runners to racing together as Team GRYT.",
    status: "pilot",
    publishedLabel: "Pilot Issue 002",
    author: "Nick Merich",
    topic: "Community",
    summary:
      "Music and running overlap is our edge: artist-led 5Ks, Saturday playlists, and what happens when a neighborhood crew lines up together.",
    thisWeeksHardThing: [
      "Running gets treated like a solo spreadsheet too often. Splits, heart rate zones, and miles logged in silence.",
      "At GRYT, music and running live in the same room. In August 2026 we hosted a free 5K in Takoma Park with two artists and 98 runners, with 84 Takoma 5K shirts printed by Commonwealth Press.",
    ],
    whereItTurned: [
      "That same energy carries right back into our local crew. Team GRYT raced the Bigger Than Sports Back-to-School 5K on August 29 and finished third among run clubs.",
      "The common thread is not elite speed. It is people showing up for each other, adding a song to the Saturday Soundtrack on their RSVP, and turning an ordinary morning into something worth remembering.",
    ],
    howToRunItOut: {
      saturdayRun:
        "Add one track to the Saturday Soundtrack when you RSVP so the crew runs to your pick.",
      workweek:
        "Pair one difficult task with a specific album or playlist so starting feels automatic.",
      everydayLife: "Build something shared instead of doing everything on your own.",
    },
    grytChallenge:
      "Pick the song that gets you out the door on cold mornings and add it to your next RSVP at grytrunclub.com/#join.",
    clubInMotion: {
      scheduleNote:
        "Saturdays at 7:00 AM on the Montour Trail and Tuesdays at 9:00 PM from Mt. Lebanon Public Library. Always verify upcoming dates at grytrunclub.com/calendar.",
      routeNote: "Montour Trail out-and-back from 212 Valley Brook Road, McMurray.",
      paceNote: "Every pace has company. Walk-run welcome. Free and open to anyone.",
      afterRun: "Stick around after the run to catch up with the crew before heading home.",
    },
    runItForward: {
      closing:
        "Whether it is a 98-runner artist 5K or 10 of us on a cold Saturday morning in McMurray, the formula does not change: do hard things together.",
      replyPrompt: "Reply with one song that belongs on the next Saturday Soundtrack.",
    },
  },
] as const;

export function getIssueBySlug(slug: string): NewsletterIssue | undefined {
  return NEWSLETTER_ISSUES.find((issue) => issue.slug === slug);
}

export function estimateReadMinutes(issue: NewsletterIssue): number {
  const parts = [
    issue.title,
    issue.summary,
    ...issue.thisWeeksHardThing,
    ...issue.whereItTurned,
    issue.howToRunItOut.saturdayRun,
    issue.howToRunItOut.workweek,
    issue.howToRunItOut.everydayLife,
    issue.grytChallenge,
    issue.clubInMotion.scheduleNote,
    issue.clubInMotion.routeNote,
    issue.clubInMotion.paceNote,
    issue.clubInMotion.afterRun,
    issue.runItForward.closing,
    issue.runItForward.replyPrompt,
  ];
  const words = parts.join(" ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function slugifyIssueTitle(title: string): string {
  const cleaned = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned || "weekly-issue";
}

export function buildReferralUrl(referrerName: string): string {
  const trimmed = referrerName.trim();
  if (!trimmed) return `${NEWSLETTER_PUBLICATION.siteUrl}/newsletter`;
  const slug = trimmed
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
  if (!slug) return `${NEWSLETTER_PUBLICATION.siteUrl}/newsletter`;
  return `${NEWSLETTER_PUBLICATION.siteUrl}/newsletter?ref=${encodeURIComponent(slug)}`;
}

// Placement tag sent with a /newsletter signup. It becomes the Beehiiv
// utm_campaign when the visitor did not arrive with one, so a "who sent you"
// value (typed or prefilled from ?ref=) stays attached to the subscriber.
export function buildSignupPlacement(referredBy: string): string {
  const slug = referredBy
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60)
    .replace(/^-|-$/g, "");
  return slug ? `newsletter_ref_${slug}` : "newsletter_page";
}

// Checks draft copy against GRYT's brand guidelines (no em dashes, no emojis,
// no "yinz", no unapproved "40 runners every Saturday" overclaim).
export function checkBrandCopy(text: string): BrandCopyWarning[] {
  const warnings: BrandCopyWarning[] = [];

  if (text.includes("\u2014")) {
    warnings.push({
      rule: "no-em-dash",
      message: "Remove em dashes from final copy. Use a period, comma, or colon instead.",
    });
  }

  // Detect common Unicode emoji ranges (Extended_Pictographic)
  if (/\p{Extended_Pictographic}/u.test(text)) {
    warnings.push({
      rule: "no-emoji",
      message: "Remove emojis from newsletter copy to match GRYT brand rules.",
    });
  }

  if (/\byinz\b/i.test(text)) {
    warnings.push({
      rule: "no-yinz",
      message: "Avoid the word 'yinz'. Show Pittsburgh through people, trails, hills, and weather.",
    });
  }

  if (/\b40\s+runners\b/i.test(text)) {
    warnings.push({
      rule: "approved-turnout-claim",
      message:
        "Do not claim '40 runners'. Approved public wording is 'usually 10 to 15 of us on a Saturday'.",
    });
  }

  return warnings;
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function splitParagraphs(text: string): string[] {
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function issueToDraft(issue: NewsletterIssue): NewsletterDraft {
  return {
    issueNumber: issue.issueNumber,
    title: issue.title,
    subject: issue.subject,
    previewText: issue.previewText,
    topic: issue.topic,
    summary: issue.summary,
    thisWeeksHardThing: issue.thisWeeksHardThing.join("\n\n"),
    whereItTurned: issue.whereItTurned.join("\n\n"),
    saturdayRun: issue.howToRunItOut.saturdayRun,
    workweek: issue.howToRunItOut.workweek,
    everydayLife: issue.howToRunItOut.everydayLife,
    grytChallenge: issue.grytChallenge,
    scheduleNote: issue.clubInMotion.scheduleNote,
    routeNote: issue.clubInMotion.routeNote,
    paceNote: issue.clubInMotion.paceNote,
    afterRun: issue.clubInMotion.afterRun,
    closing: issue.runItForward.closing,
    replyPrompt: issue.runItForward.replyPrompt,
  };
}

export function renderNewsletterEmailHtml(draft: NewsletterDraft): string {
  const issueNum = String(draft.issueNumber).padStart(3, "0");
  const slug = slugifyIssueTitle(draft.title);
  const webUrl = `${NEWSLETTER_PUBLICATION.siteUrl}/newsletter/${slug}`;
  const hardThingParas = splitParagraphs(draft.thisWeeksHardThing)
    .map(
      (p) =>
        `<p style="margin:0 0 14px 0;font-size:16px;line-height:1.65;color:#111111;">${escapeHtml(p)}</p>`,
    )
    .join("\n");
  const turnedParas = splitParagraphs(draft.whereItTurned)
    .map(
      (p) =>
        `<p style="margin:0 0 14px 0;font-size:16px;line-height:1.65;color:#111111;">${escapeHtml(p)}</p>`,
    )
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(draft.subject || draft.title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F5F1EA;color:#0B0B0B;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(draft.previewText)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F5F1EA;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #D9D2C5;">
          <tr>
            <td style="background-color:#0B0B0B;padding:28px 28px 24px 28px;border-bottom:4px solid #89CFF0;">
              <p style="margin:0 0 8px 0;font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#89CFF0;">
                GRYT RUN CLUB · ISSUE ${issueNum}
              </p>
              <h1 style="margin:0;font-family:Oswald,Impact,'Arial Narrow',sans-serif;font-size:32px;line-height:1.05;font-weight:700;text-transform:uppercase;color:#FFFFFF;">
                ${escapeHtml(draft.title || "Doing Hard Things Together")}
              </h1>
              <p style="margin:10px 0 0 0;font-size:14px;line-height:1.5;color:#F5F1EA;">
                ${escapeHtml(draft.previewText)}
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <h2 style="margin:0 0 12px 0;font-family:Oswald,Impact,'Arial Narrow',sans-serif;font-size:20px;line-height:1.15;text-transform:uppercase;color:#0B0B0B;">
                This Week's Hard Thing
              </h2>
              ${hardThingParas}

              <h2 style="margin:26px 0 12px 0;font-family:Oswald,Impact,'Arial Narrow',sans-serif;font-size:20px;line-height:1.15;text-transform:uppercase;color:#0B0B0B;">
                Where It Turned
              </h2>
              ${turnedParas}

              <h2 style="margin:26px 0 12px 0;font-family:Oswald,Impact,'Arial Narrow',sans-serif;font-size:20px;line-height:1.15;text-transform:uppercase;color:#0B0B0B;">
                How to Run It Out
              </h2>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 16px 0;background-color:#F5F1EA;border-left:4px solid #89CFF0;">
                <tr>
                  <td style="padding:16px 18px;">
                    <p style="margin:0 0 10px 0;font-size:15px;line-height:1.55;color:#0B0B0B;"><strong>On a Saturday run:</strong> ${escapeHtml(draft.saturdayRun)}</p>
                    <p style="margin:0 0 10px 0;font-size:15px;line-height:1.55;color:#0B0B0B;"><strong>In a workweek:</strong> ${escapeHtml(draft.workweek)}</p>
                    <p style="margin:0;font-size:15px;line-height:1.55;color:#0B0B0B;"><strong>In everyday life:</strong> ${escapeHtml(draft.everydayLife)}</p>
                  </td>
                </tr>
              </table>

              <h2 style="margin:26px 0 12px 0;font-family:Oswald,Impact,'Arial Narrow',sans-serif;font-size:20px;line-height:1.15;text-transform:uppercase;color:#0B0B0B;">
                This Week's GRYT Challenge
              </h2>
              <p style="margin:0 0 16px 0;font-size:16px;line-height:1.65;color:#0B0B0B;padding:16px 18px;border:1px solid #0B0B0B;background-color:#FFFFFF;">
                ${escapeHtml(draft.grytChallenge)}
              </p>

              <h2 style="margin:26px 0 12px 0;font-family:Oswald,Impact,'Arial Narrow',sans-serif;font-size:20px;line-height:1.15;text-transform:uppercase;color:#0B0B0B;">
                GRYT Club in Motion
              </h2>
              <p style="margin:0 0 8px 0;font-size:15px;line-height:1.6;color:#111111;"><strong>Schedule:</strong> ${escapeHtml(draft.scheduleNote)}</p>
              <p style="margin:0 0 8px 0;font-size:15px;line-height:1.6;color:#111111;"><strong>Route:</strong> ${escapeHtml(draft.routeNote)}</p>
              <p style="margin:0 0 8px 0;font-size:15px;line-height:1.6;color:#111111;"><strong>Pace:</strong> ${escapeHtml(draft.paceNote)}</p>
              <p style="margin:0 0 18px 0;font-size:15px;line-height:1.6;color:#111111;"><strong>After:</strong> ${escapeHtml(draft.afterRun)}</p>

              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:18px 0 24px 0;">
                <tr>
                  <td style="background-color:#89CFF0;">
                    <a href="https://grytrunclub.com/#join" style="display:inline-block;padding:13px 22px;font-size:13px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#0B0B0B;text-decoration:none;">
                      RSVP for Saturday at grytrunclub.com
                    </a>
                  </td>
                </tr>
              </table>

              <h2 style="margin:26px 0 12px 0;font-family:Oswald,Impact,'Arial Narrow',sans-serif;font-size:20px;line-height:1.15;text-transform:uppercase;color:#0B0B0B;">
                Run It Forward
              </h2>
              <p style="margin:0 0 12px 0;font-size:16px;line-height:1.65;color:#111111;">${escapeHtml(draft.closing)}</p>
              <p style="margin:0 0 18px 0;font-size:16px;line-height:1.65;font-weight:600;color:#0B0B0B;">${escapeHtml(draft.replyPrompt)}</p>
              <p style="margin:0;font-size:14px;line-height:1.6;color:#4A4A4A;">
                Know someone who should come with you? Forward this email and tell them: Come Saturday. I will be there with you.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 28px;background-color:#F5F1EA;border-top:1px solid #D9D2C5;font-size:12px;line-height:1.6;color:#4A4A4A;">
              <p style="margin:0 0 6px 0;font-weight:700;color:#0B0B0B;text-transform:uppercase;letter-spacing:0.1em;">
                GRYT Run Club · Do Hard Things Together
              </p>
              <p style="margin:0;">
                Read this issue online: <a href="${escapeHtml(webUrl)}" style="color:#0B0B0B;text-decoration:underline;">${escapeHtml(webUrl)}</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function renderNewsletterTypeScriptSnippet(draft: NewsletterDraft): string {
  const issueObj: NewsletterIssue = {
    slug: slugifyIssueTitle(draft.title),
    issueNumber: draft.issueNumber,
    title: draft.title.trim(),
    subject: draft.subject.trim(),
    previewText: draft.previewText.trim(),
    status: "published",
    publishedLabel: `Issue ${String(draft.issueNumber).padStart(3, "0")}`,
    author: "Nick Merich",
    topic: draft.topic.trim() || "Weekly",
    summary: draft.summary.trim(),
    thisWeeksHardThing: splitParagraphs(draft.thisWeeksHardThing),
    whereItTurned: splitParagraphs(draft.whereItTurned),
    howToRunItOut: {
      saturdayRun: draft.saturdayRun.trim(),
      workweek: draft.workweek.trim(),
      everydayLife: draft.everydayLife.trim(),
    },
    grytChallenge: draft.grytChallenge.trim(),
    clubInMotion: {
      scheduleNote: draft.scheduleNote.trim(),
      routeNote: draft.routeNote.trim(),
      paceNote: draft.paceNote.trim(),
      afterRun: draft.afterRun.trim(),
    },
    runItForward: {
      closing: draft.closing.trim(),
      replyPrompt: draft.replyPrompt.trim(),
    },
  };

  return JSON.stringify(issueObj, null, 2);
}
