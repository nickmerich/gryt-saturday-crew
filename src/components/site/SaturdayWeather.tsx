import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CloudRain, Wind, Thermometer, AlertTriangle } from "lucide-react";
import { getSaturdayForecast } from "@/lib/weather.functions";
import { resolveWeatherState } from "@/lib/weather-state";

function Stat({
  icon,
  label,
  value,
  sub,
  hot,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  hot?: boolean;
}) {
  return (
    <div
      className={`border p-3 sm:p-5 min-w-0 ${hot ? "border-blue bg-blue/10" : "border-foreground/20 bg-background/50"}`}
    >
      <div className="flex min-h-7 items-start gap-2 text-foreground sm:min-h-0 sm:items-center [&>svg]:hidden sm:[&>svg]:block">
        {icon}
        <span className="text-[11px] tracking-[0.12em] sm:tracking-[0.2em] uppercase leading-tight">{label}</span>
      </div>
      <div className="display-condensed mt-2 text-[clamp(28px,8vw,48px)] leading-[0.95] tabular-nums">
        {value}
      </div>
      {sub ? <div className="mt-1 text-[12px] text-foreground/75">{sub}</div> : null}
    </div>
  );
}

export function SaturdayWeather({ embedded = false }: { embedded?: boolean } = {}) {
  const fetchForecast = useServerFn(getSaturdayForecast);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["saturday-forecast"],
    queryFn: () => fetchForecast(),
    staleTime: 15 * 60 * 1000,
  });

  const viewState = resolveWeatherState({
    isPending,
    isError,
    available: data?.available,
  });

  const rain = data?.rainChance ?? null;
  const wind = data?.windMph ?? null;
  const temp = data?.tempF ?? null;

  const alerts: string[] = [];
  if (rain != null && rain >= 40) alerts.push("Rain likely. Hat and a dry shirt in the car.");
  if (wind != null && wind >= 15) alerts.push("Wind on the trail. Head out into it, ride it home.");
  if (temp != null && temp <= 32) alerts.push("Freezing at the lot. Gloves. Layers you can shed.");
  if (temp != null && temp >= 80) alerts.push("Hot start. Bring water, run the shade.");

  return (
    <section
      id="weather"
      aria-label="Saturday weather"
      className={embedded ? "text-foreground" : "relative overflow-hidden concrete grain border-t-2 border-blue text-foreground py-14 md:py-20 px-6 sm:px-12 lg:px-24"}
    >
      <div className={embedded ? "relative" : "relative max-w-[1180px] mx-auto"}>
        {embedded ? (
          <h3 className="display-condensed text-[28px] leading-none md:text-[34px]">What to wear</h3>
        ) : (
          <>
            <div className="eyebrow eyebrow-blue mb-3">Saturday conditions</div>
            <h2 className="display-condensed text-[clamp(30px,7vw,64px)] leading-[0.94]">
              SATURDAY 7:00 AM
            </h2>
          </>
        )}
        <p className="mt-3 text-[14px] sm:text-[15px] text-foreground/70">
          Valley Brook Road lot{data?.dateLabel ? ` · ${data.dateLabel}` : ""}. Forecast pulled
          from the National Weather Service.
        </p>

        {viewState === "loading" ? (
          <div className="mt-8 h-[120px] border border-foreground/15 bg-background/40 animate-pulse motion-reduce:animate-none" />
        ) : viewState === "error" ? (
          <div
            role="alert"
            className="mt-8 flex flex-wrap items-center justify-between gap-4 border border-foreground/20 bg-background/50 p-5 text-[14px] text-foreground/75"
          >
            <span>Could not load the forecast right now. The run goes either way.</span>
            <button
              type="button"
              onClick={() => void refetch()}
              className="border border-foreground/30 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em] text-foreground hover:bg-foreground hover:text-background transition-colors"
            >
              Try again
            </button>
          </div>
        ) : viewState === "unavailable" ? (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border border-foreground/20 bg-background/50 p-5 text-[14px] text-foreground/70">
            <span>
              Saturday's forecast isn't available right now. Check back closer to Saturday. The run
              goes either way.
            </span>
            <button
              type="button"
              onClick={() => void refetch()}
              className="border border-foreground/30 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em] text-foreground hover:bg-foreground hover:text-background transition-colors"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            {alerts.length > 0 ? (
              <div className="mt-8 border-2 border-blue bg-blue text-ink p-4 sm:p-5">
                <div className="flex items-center gap-2">
                  <AlertTriangle size={18} strokeWidth={2.25} />
                  <span className="display-condensed text-[18px] sm:text-[22px]">
                    Dress for it
                  </span>
                </div>
                <ul className="mt-2 space-y-1 text-[13px] sm:text-[14px] font-medium">
                  {alerts.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-4">
              <Stat
                icon={<Thermometer size={16} strokeWidth={2} />}
                label="Temp at 7 AM"
                value={temp != null ? `${temp}°` : "--"}
                sub={data?.shortForecast ?? undefined}
              />
              <Stat
                icon={<CloudRain size={16} strokeWidth={2} />}
                label="Rain chance"
                value={rain != null ? `${rain}%` : "--"}
                hot={rain != null && rain >= 40}
                sub={rain != null && rain >= 40 ? "Wet start" : "Dry start"}
              />
              <Stat
                icon={<Wind size={16} strokeWidth={2} />}
                label="Wind"
                value={wind != null ? `${wind}` : "--"}
                hot={wind != null && wind >= 15}
                sub={
                  wind != null
                    ? `mph${data?.windDirection ? ` · ${data.windDirection}` : ""}`
                    : undefined
                }
              />
            </div>
            <a
              href="/resources/what-to-wear-running?saturday=1"
              className="mt-3 inline-flex min-h-11 items-center text-[14px] font-bold text-foreground underline underline-offset-4 hover:text-foreground"
            >
              What should I wear for this? Build your outfit
            </a>
          </>
        )}
      </div>
    </section>
  );
}
