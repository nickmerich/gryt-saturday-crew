import { describe, expect, it } from "vitest";
import { capStockLabel, publicCapProducts } from "../src/lib/pittsburgh-cap";
describe("Single-hat public catalog", () => {
  const products = [{ sku: "GRYT-FM-CAP-01" }, { sku: "GRYT-PGH-CAP-01" }];
  it("lists only Pittsburgh when checkout has no SKU", () =>
    expect(publicCapProducts(products)).toEqual([{ sku: "GRYT-PGH-CAP-01" }]));
  it("keeps Pittsburgh product links selectable", () =>
    expect(publicCapProducts(products, "GRYT-PGH-CAP-01")).toEqual([{ sku: "GRYT-PGH-CAP-01" }]));
  it("does not list the retired founding hat from an old link", () =>
    expect(publicCapProducts(products, "GRYT-FM-CAP-01")).toEqual([]));
});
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
