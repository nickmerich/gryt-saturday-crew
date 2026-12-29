export type WeatherViewState = "loading" | "error" | "unavailable" | "ready";

/**
 * Separate a failed forecast query from a response where forecast data is
 * unavailable (either outside the NWS 7-day window or an upstream NWS miss).
 */
export function resolveWeatherState(input: {
  isPending: boolean;
  isError: boolean;
  available?: boolean;
}): WeatherViewState {
  if (input.isPending) return "loading";
  if (input.isError) return "error";
  if (!input.available) return "unavailable";
  return "ready";
}
