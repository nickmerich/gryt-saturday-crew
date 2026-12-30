import { describe, expect, test } from "bun:test";
import { friendlyErrorMessage } from "../src/lib/friendly-error";

describe("friendlyErrorMessage", () => {
  const fallback = "Couldn't load your runs. Please try again.";

  test("returns fallback for non-Error values and empty messages", () => {
    expect(friendlyErrorMessage(null, fallback)).toBe(fallback);
    expect(friendlyErrorMessage("boom", fallback)).toBe(fallback);
    expect(friendlyErrorMessage(new Error(""), fallback)).toBe(fallback);
    expect(friendlyErrorMessage(new Error("   "), fallback)).toBe(fallback);
  });

  test("hides raw transport, server, and unknown short error strings", () => {
    expect(friendlyErrorMessage(new Error("ECONNRESET"), fallback)).toBe(fallback);
    expect(friendlyErrorMessage(new Error("Internal server error"), fallback)).toBe(fallback);
    expect(friendlyErrorMessage(new Error("Failed to fetch"), fallback)).toBe(fallback);
    expect(friendlyErrorMessage(new Error("HTTP 502 Bad Gateway"), fallback)).toBe(fallback);
    expect(friendlyErrorMessage(new Error("Unexpected token < in JSON"), fallback)).toBe(fallback);
    expect(friendlyErrorMessage(new Error("Strava is not configured"), fallback)).toBe(fallback);
    expect(friendlyErrorMessage(new Error("Invalid image payload"), fallback)).toBe(fallback);
    expect(friendlyErrorMessage(new Error("no blob"), fallback)).toBe(fallback);
  });

  test("passes through exact allowlisted runner-safe messages", () => {
    expect(
      friendlyErrorMessage(
        new Error("Your Strava session expired. Reconnect to continue."),
        fallback,
      ),
    ).toBe("Your Strava session expired. Reconnect to continue.");
    expect(
      friendlyErrorMessage(new Error("That run is no longer available on Strava."), fallback),
    ).toBe("That run is no longer available on Strava.");
    expect(friendlyErrorMessage(new Error("That file is too large."), fallback)).toBe(
      "That file is too large.",
    );
  });
});
