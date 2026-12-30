import { describe, expect, test } from "bun:test";
import { chromeHref } from "../src/lib/site-chrome";

describe("shared nav and footer hrefs", () => {
  test("on the homepage, section links stay in-page", () => {
    expect(chromeHref("/", "/#join")).toBe("#join");
    expect(chromeHref("/", "/#details")).toBe("#details");
    expect(chromeHref("/", "/")).toBe("#top");
  });
  test("other links are unchanged on the homepage", () => {
    expect(chromeHref("/", "/about")).toBe("/about");
    expect(chromeHref("/", "https://www.strava.com/clubs/1708552")).toBe("https://www.strava.com/clubs/1708552");
  });
  test("every other page keeps the absolute link", () => {
    expect(chromeHref("/about", "/#join")).toBe("/#join");
    expect(chromeHref("/about", "/")).toBe("/");
    expect(chromeHref("", "/#join")).toBe("/#join");
  });
});
