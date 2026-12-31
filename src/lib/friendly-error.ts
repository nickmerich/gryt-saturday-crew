/**
 * Exact allowlist of runner-facing error messages that are safe to surface
 * directly in toasts. Any other error message (transport codes, HTTP status
 * text, internal errors, or unknown strings) falls back to the plain fallback.
 */
const RUNNER_SAFE_MESSAGES = new Set<string>([
  "Your Strava session expired. Reconnect to continue.",
  "That run is no longer available on Strava.",
  "Couldn't load your Strava runs. Please try again.",
  "Couldn't load the run details. Please try again.",
  "Couldn't save your recap. Please try again.",
  "Couldn't create share link. Please try again.",
  "That file is too large.",
  "Couldn't read that activity file.",
]);

export function friendlyErrorMessage(err: unknown, fallback: string): string {
  if (!(err instanceof Error)) return fallback;
  const raw = err.message.trim();
  if (RUNNER_SAFE_MESSAGES.has(raw)) {
    return raw;
  }
  return fallback;
}
