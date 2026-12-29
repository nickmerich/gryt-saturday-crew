import { describe, expect, it } from "bun:test";
import { friendlyErrorMessage } from "../src/lib/friendly-error";

describe("friendlyErrorMessage", () => {
  const fallback = "Couldn't load your runs. Please try again.";

  it("returns fallback for non-Error values and empty messages", () => {
    expect(friendlyErrorMessage(null, fallback)).toBe(fallback);
    expect(friendlyErrorMessage("boom", fallback)).toBe(fallback);
    expect(friendlyErrorMessage(new Error(""), fallback)).toBe(fallback);
    expect(friendlyErrorMessage(new Error("   "), fallback)).toBe(fallback);
  });

  it("hides raw transport, status, JSON, and internal validation errors", () => {
    expect(friendlyErrorMessage(new Error("Failed to fetch"), fallback)).toBe(fallback);
    expect(friendlyErrorMessage(new Error("HTTP 500 Internal Server Error"), fallback)).toBe(fallback);
    expect(friendlyErrorMessage(new Error("[401] Strava token exchange failed"), fallback)).toBe(fallback);
    expect(friendlyErrorMessage(new Error("Invalid image payload"), fallback)).toBe(fallback);
    expect(friendlyErrorMessage(new Error("Missing access token"), fallback)).toBe(fallback);
    expect(friendlyErrorMessage(new Error('{"error":"bad_request"}'), fallback)).toBe(fallback);
    expect(friendlyErrorMessage(new Error("Line 1\n  at foo.ts:10"), fallback)).toBe(fallback);
    expect(friendlyErrorMessage(new Error("Strava is not configured"), fallback)).toBe(fallback);
  });

  it("passes through short plain runner-facing sentences", () => {
    expect(
      friendlyErrorMessage(
        new Error("Your Strava session expired. Reconnect to continue."),
        fallback,
      ),
    ).toBe("Your Strava session expired. Reconnect to continue.");
    expect(
      friendlyErrorMessage(
        new Error("That run is no longer available on Strava."),
        fallback,
      ),
    ).toBe("That run is no longer available on Strava.");
  });
});
