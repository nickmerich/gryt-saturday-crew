import { describe, expect, it } from "bun:test";
import { resolveWeatherState } from "../src/lib/weather-state";

describe("resolveWeatherState", () => {
  it("returns loading while pending", () => {
    expect(resolveWeatherState({ isPending: true, isError: false, available: false })).toBe(
      "loading",
    );
  });

  it("returns error when the query fails", () => {
    expect(resolveWeatherState({ isPending: false, isError: true, available: false })).toBe(
      "error",
    );
    expect(resolveWeatherState({ isPending: false, isError: true, available: undefined })).toBe(
      "error",
    );
  });

  it("returns unavailable when the query succeeds without forecast data", () => {
    expect(resolveWeatherState({ isPending: false, isError: false, available: false })).toBe(
      "unavailable",
    );
  });

  it("returns ready when the forecast is available", () => {
    expect(resolveWeatherState({ isPending: false, isError: false, available: true })).toBe(
      "ready",
    );
  });
});
