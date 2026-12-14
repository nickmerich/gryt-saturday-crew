import { describe, expect, it } from "vitest";
import { capStockLabel } from "../src/lib/pittsburgh-cap";
describe("Pittsburgh Cap stock labels", () => {
  it("shows the exact edition count", () => expect(capStockLabel(75)).toBe("75 of 75 left"));
  it("marks ten or fewer as low stock", () => {
    expect(capStockLabel(10)).toBe("Only 10 left");
    expect(capStockLabel(1)).toBe("Only 1 left");
  });
  it("shows sold out only at zero", () => expect(capStockLabel(0)).toBe("All 75 are gone."));
  it("does not invent stock when the catalog is unavailable", () =>
    expect(capStockLabel(undefined)).toBe("Availability could not be confirmed."));
});
