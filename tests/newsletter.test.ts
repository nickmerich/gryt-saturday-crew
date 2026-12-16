import { describe, expect, it } from "bun:test";
import {
  buildReferralUrl,
  buildSignupPlacement,
  checkBrandCopy,
  escapeHtml,
  estimateReadMinutes,
  getIssueBySlug,
  issueToDraft,
  NEWSLETTER_ISSUES,
  REFERRAL_MILESTONES,
  renderNewsletterEmailHtml,
  renderNewsletterTypeScriptSnippet,
  slugifyIssueTitle,
} from "../src/lib/newsletter";

describe("owned newsletter data and guardrails", () => {
  it("passes brand copy checks with zero warnings on all starter issues", () => {
    expect(NEWSLETTER_ISSUES.length).toBeGreaterThanOrEqual(2);
    for (const issue of NEWSLETTER_ISSUES) {
      const fullText = [
        issue.title,
        issue.subject,
        issue.previewText,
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
      ].join("\n");

      expect(checkBrandCopy(fullText)).toEqual([]);
      expect(estimateReadMinutes(issue)).toBeGreaterThanOrEqual(1);
    }
  });

  it("flags em dashes, emojis, yinz, and unapproved turnout claims", () => {
    const warnings = checkBrandCopy(
      "Yinz should come run with 40 runners this Saturday — it is awesome 🏃",
    );
    const rules = warnings.map((w) => w.rule);
    expect(rules).toContain("no-em-dash");
    expect(rules).toContain("no-emoji");
    expect(rules).toContain("no-yinz");
    expect(rules).toContain("approved-turnout-claim");
  });

  it("slugifies titles cleanly and handles empty input", () => {
    expect(slugifyIssueTitle("Why Saturday Needed a Home!")).toBe("why-saturday-needed-a-home");
    expect(slugifyIssueTitle("   ")).toBe("weekly-issue");
  });

  it("builds referral links with encoded ref slugs", () => {
    expect(buildReferralUrl("Nick Merich")).toBe(
      "https://grytrunclub.com/newsletter?ref=nick-merich",
    );
    expect(buildReferralUrl("   ")).toBe("https://grytrunclub.com/newsletter");
    expect(REFERRAL_MILESTONES.map((m) => m.count)).toEqual([1, 3, 5, 10]);
  });

  it("looks up issues by slug", () => {
    const found = getIssueBySlug("why-saturday-needed-a-home");
    expect(found?.issueNumber).toBe(1);
    expect(getIssueBySlug("does-not-exist")).toBeUndefined();
  });

  it("renders table-safe, HTML-escaped email HTML with GRYT brand tokens", () => {
    const draft = issueToDraft(NEWSLETTER_ISSUES[0]);
    draft.title = 'Cold <Morning> & "True" Miles';
    const html = renderNewsletterEmailHtml(draft);

    expect(html).toContain("#0B0B0B");
    expect(html).toContain("#F5F1EA");
    expect(html).toContain("#89CFF0");
    expect(html).toContain("This Week's Hard Thing");
    expect(html).toContain("Where It Turned");
    expect(html).toContain("How to Run It Out");
    expect(html).toContain("This Week's GRYT Challenge");
    expect(html).toContain("GRYT Club in Motion");
    expect(html).toContain("Run It Forward");
    expect(html).toContain(escapeHtml(draft.title));
    expect(html).not.toContain("<Morning>");
  });

  it("exports valid JSON for the archive snippet", () => {
    const draft = issueToDraft(NEWSLETTER_ISSUES[0]);
    const raw = renderNewsletterTypeScriptSnippet(draft);
    const parsed = JSON.parse(raw);
    expect(parsed.slug).toBe("why-saturday-needed-a-home");
    expect(parsed.issueNumber).toBe(1);
    expect(Array.isArray(parsed.thisWeeksHardThing)).toBe(true);
    expect(parsed.howToRunItOut.saturdayRun).toBe(draft.saturdayRun);
  });

  it("tags signups with a referral placement that fits the subscribe endpoint", () => {
    expect(buildSignupPlacement("")).toBe("newsletter_page");
    expect(buildSignupPlacement("   ")).toBe("newsletter_page");
    expect(buildSignupPlacement("!!!")).toBe("newsletter_page");
    expect(buildSignupPlacement("Alex Runner")).toBe("newsletter_ref_alex-runner");
    expect(buildSignupPlacement("alex-runner")).toBe("newsletter_ref_alex-runner");
    expect(buildSignupPlacement("<script>x</script>")).toBe("newsletter_ref_scriptxscript");
    // The endpoint caps utm_campaign at 120 characters.
    expect(buildSignupPlacement("a ".repeat(200)).length).toBeLessThanOrEqual(120);
    expect(buildSignupPlacement("a ".repeat(200)).endsWith("-")).toBe(false);
  });
});
