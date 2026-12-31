import { describe, expect, it } from "bun:test";
import { parseLibraryTopic } from "../src/lib/library-topic";

describe("parseLibraryTopic", () => {
  it("returns all when search is empty or missing topic", () => {
    expect(parseLibraryTopic("")).toBe("all");
    expect(parseLibraryTopic(undefined)).toBe("all");
    expect(parseLibraryTopic(null)).toBe("all");
    expect(parseLibraryTopic("?foo=bar")).toBe("all");
  });

  it("parses valid topics with or without leading question mark", () => {
    expect(parseLibraryTopic("?topic=safety")).toBe("safety");
    expect(parseLibraryTopic("topic=training")).toBe("training");
    expect(parseLibraryTopic("?utm=1&topic=fuel#library")).toBe("fuel");
  });

  it("falls back to all for unknown topic values", () => {
    expect(parseLibraryTopic("?topic=nonexistent")).toBe("all");
    expect(parseLibraryTopic("?topic=")).toBe("all");
  });
});
