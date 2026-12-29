import { expect, test } from "bun:test";
import { plural } from "../src/components/site/RunReportBits";

test("shared timer results use the singular only for one runner", () => {
  expect(plural(0, "runner", "runners")).toBe("0 runners");
  expect(plural(1, "runner", "runners")).toBe("1 runner");
  expect(plural(2, "runner", "runners")).toBe("2 runners");
});
