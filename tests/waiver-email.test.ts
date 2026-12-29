import { expect, test } from "bun:test";
import { createElement } from "react";
import { render } from "@react-email/render";
import { template } from "../src/lib/email-templates/waiver-confirmation";
import { ACTIVE_WAIVER, waiverSeasonInfo } from "../src/lib/waiver-season";

for (const [label, data, year] of [
  ["legacy, missing season", { signedOn: "2026-12-30" }, 2026],
  ["retry for the prior season", waiverSeasonInfo(2026), 2026],
  ["new season signed in December", { ...ACTIVE_WAIVER, signedOn: "2026-12-30" }, 2027],
  ["preview", template.previewData, ACTIVE_WAIVER.season],
] as const) {
  test(`waiver email uses the signed season: ${label}`, async () => {
    expect(template.subject(data)).toBe(`Waiver signed · covered through Dec 31, ${year}`);
    const message = createElement(template.component, data);
    const html = (await render(message)).replace(/<!--.*?-->/g, "");
    expect(html).toContain(`through Dec 31, ${year}.`);
    expect(html).toContain(`GRYT RUN CLUB · ${year} SEASON`);
    expect(html).toContain(`December 31, ${year}`);
    expect(html).toContain(`until January ${year + 1}.`);
    expect(html).toContain(`gryt-run-club-${year}-v1`);
    const plain = (await render(message, { plainText: true })).replace(/\s+/g, " ");
    expect(plain).toContain(`Dec 31, ${year}`);
    expect(plain).toContain(`gryt-run-club-${year}-v1`);
  });
}
