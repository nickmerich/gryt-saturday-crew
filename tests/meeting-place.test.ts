import { describe, expect, test } from "bun:test";
import { RUN_LOCATION } from "../src/lib/run-schedule";

// GRYT meets at the Montour / Peters Trail lot on Valley Brook Road.
// Peterswood Park is a different Peters Township park at 750 Bebout Road, Venetia,
// so the meeting place must never be named after it.
describe("Saturday meeting place", () => {
  test("canonical location is the Valley Brook Road lot", () => {
    expect(RUN_LOCATION.name).toContain("Valley Brook Road");
    expect(RUN_LOCATION.name).not.toContain("Peterswood");
    expect(RUN_LOCATION.address).toBe("212 Valley Brook Rd, McMurray, PA 15317");
    expect(RUN_LOCATION.mapsUrl).toContain("212+Valley+Brook+Rd");
  });
});
