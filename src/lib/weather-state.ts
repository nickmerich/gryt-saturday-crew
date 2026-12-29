export type WeatherViewState = "loading" | "error" | "not-out-yet" | "ready";

/**
 * Separate a failed forecast request from a forecast window that has not
 * reached the target Saturday yet.
 */
export function resolveWeatherState(input: {
  isPending: boolean;
  isError: boolean;
  available?: boolean;
}): WeatherViewState {
  if (input.isPending) return "loading";
  if (input.isError) return "error";
  if (!input.available) return "not-out-yet";
  return "ready";
}
