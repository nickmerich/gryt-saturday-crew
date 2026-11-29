import { describe, expect, test } from "bun:test";
import { GA_INLINE_SCRIPT, GA_MEASUREMENT_ID } from "../src/lib/ga-config";

/** Run the inline GA bootstrap against a fake window and return what it queued. */
function configFor(href: string) {
  const url = new URL(href);
  const win: Record<string, unknown> = {
    location: { pathname: url.pathname, origin: url.origin, href: url.href, search: url.search },
  };
  new Function("window", `with (window) { ${GA_INLINE_SCRIPT} }`)(win);
  const layer = win.dataLayer as IArguments[];
  const config = layer.map((a) => Array.from(a)).find((a) => a[0] === "config");
  return config as [string, string, Record<string, unknown>];
}

describe("analytics never sees check-in codes", () => {
  test("/checkin with a sign code reports the path only", () => {
    const [, id, opts] = configFor("https://grytrunclub.com/checkin?s=ABCDEFGHJKMNPQRS");
    expect(id).toBe(GA_MEASUREMENT_ID);
    expect(opts.page_location).toBe("https://grytrunclub.com/checkin");
  });
  test("/checkin with a rotating code reports the path only", () => {
    const [, , opts] = configFor("https://grytrunclub.com/checkin/?c=ABCDEFGH");
    expect(opts.page_location).toBe("https://grytrunclub.com/checkin/");
    expect(String(opts.page_location)).not.toContain("ABCDEFGH");
  });
  test("other pages keep default GA behaviour", () => {
    const [, , opts] = configFor("https://grytrunclub.com/?utm_source=ig");
    expect(opts).toEqual({});
  });
});
