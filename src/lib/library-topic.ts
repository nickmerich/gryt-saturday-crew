import { TOPICS, type Topic } from "./library";

/**
 * Parse a URL query string into a valid Runner Library topic filter,
 * falling back to "all" for missing or unrecognized values.
 */
export function parseLibraryTopic(search: string | undefined | null): Topic | "all" {
  if (!search) return "all";
  const withoutHash = search.split("#")[0] ?? "";
  const query = withoutHash.startsWith("?") ? withoutHash.slice(1) : withoutHash;
  const raw = new URLSearchParams(query).get("topic");
  if (raw && TOPICS.some((x) => x.id === raw)) {
    return raw as Topic;
  }
  return "all";
}
