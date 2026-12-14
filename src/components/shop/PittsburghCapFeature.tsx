import { Link } from "@tanstack/react-router";
import overview from "@/assets/pittsburgh-cap/overview.jpeg.asset.json";
export function PittsburghCapFeature({
  compact = false,
  remaining,
}: {
  compact?: boolean;
  remaining?: number | null;
}) {
  return (
    <section
      aria-label="Pittsburgh Cap"
      className={`grid gap-8 border-y border-foreground/20 py-10 ${compact ? "sm:grid-cols-[240px_1fr]" : "md:grid-cols-2"}`}
    >
      <Link
        to="/shop/pittsburgh-cap"
        aria-label="See the Pittsburgh Cap"
        className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
      >
        <img
          src={overview.url}
          alt="Black Pittsburgh Cap with gold GRYT embroidery and a gold brim edge"
          width={1440}
          height={1920}
          loading="lazy"
          className="aspect-[3/4] w-full object-cover"
          style={{ filter: "none" }}
        />
      </Link>
      <div className="self-center">
        <p className="eyebrow">GRYT · 75 MADE</p>
        <h2 className="mt-4 font-display text-4xl font-bold">The Pittsburgh Cap</h2>
        <p className="mt-4 text-lg">Black on black. Gold where it counts.</p>
        <p className="mt-5 font-mono text-xl">$30</p>
        <p className="mt-2 text-sm">$5 US shipping, or free Saturday pickup.</p>
        {remaining !== undefined && remaining !== null && (
          <p className="mt-3 font-mono">
            {remaining === 0 ? "All 75 are gone." : `${remaining} of 75 left`}
          </p>
        )}
        <Link
          to="/shop/pittsburgh-cap"
          className="mt-7 inline-flex min-h-12 items-center bg-blue px-6 font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
        >
          See the cap
        </Link>
        <p className="mt-5 text-sm">The run stays free. Gear is optional.</p>
      </div>
    </section>
  );
}
