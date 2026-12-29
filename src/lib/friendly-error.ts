/**
 * Return a plain runner-facing fallback message when an error looks like a
 * raw network, server, SDK, or internal validation error. Known user-facing
 * sentences (such as session expiry) pass through unchanged.
 */
const RAW_ERROR_PATTERN =
  /\b(fetch|network|timeout|ECONN|ENOTFOUND|HTTP\s*\d{3}|status\s*\d{3}|TypeError|SyntaxError|ReferenceError|RangeError|JSON|Unexpected token|SQL|PGRST|supabase|stack|payload|access token|not configured|Invalid code|Invalid activity|undefined|null)\b/i;

const RAW_SYNTAX_PATTERN = /[{}[\]<>]|https?:\/\/|\n/;

export function friendlyErrorMessage(err: unknown, fallback: string): string {
  if (!(err instanceof Error)) return fallback;
  const raw = err.message.trim();
  if (!raw || raw.length > 160) return fallback;
  if (RAW_ERROR_PATTERN.test(raw) || RAW_SYNTAX_PATTERN.test(raw)) {
    return fallback;
  }
  return raw;
}
