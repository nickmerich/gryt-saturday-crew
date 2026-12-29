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

  it("returns not-out-yet when the query succeeds but the forecast window has not reached Saturday", () => {
    expect(resolveWeatherState({ isPending: false, isError: false, available: false })).toBe(
      "not-out-yet",
    );
  });

  it("returns ready when the forecast is available", () => {
    expect(resolveWeatherState({ isPending: false, isError: false, available: true })).toBe(
      "ready",
    );
  });
});
