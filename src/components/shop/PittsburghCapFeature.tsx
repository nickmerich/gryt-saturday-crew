import { Link } from "@tanstack/react-router";
import overview from "@/assets/pittsburgh-cap/overview.jpeg.asset.json";
import { capStockLabel } from "@/lib/pittsburgh-cap";
export function PittsburghCapFeature({
  compact = false,
  homepage = false,
  remaining,
}: {
  compact?: boolean;
  homepage?: boolean;
  remaining?: number | null;
}) {
  return (
    <section
      aria-label="The Pittsburgh GRYT Hat"
      className={`grid gap-8 ${homepage ? "border border-foreground/15 bg-blue/10 p-5 sm:p-8 lg:p-12" : "border-y border-foreground/20 py-8 sm:py-10"} ${compact ? "sm:grid-cols-[240px_1fr]" : "md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-14"}`}
    >
      <Link
        to="/shop/pittsburgh-cap"
        aria-label="See The Pittsburgh GRYT Hat"
        className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
      >
        <img
          src={overview.url}
          alt="Black Pittsburgh GRYT Hat with gold GRYT embroidery and a gold brim edge"
          width={1440}
          height={1920}
          loading={compact || homepage ? "lazy" : "eager"}
          fetchPriority={compact || homepage ? "auto" : "high"}
          className={`w-full object-cover ${homepage ? "aspect-[4/3] md:aspect-[4/5]" : compact ? "aspect-[3/4]" : "aspect-[4/5]"}`}
          style={{ filter: "none" }}
        />
      </Link>
      <div className="min-w-0 self-center">
        <p className="eyebrow">GRYT · 75 MADE</p>
        <h2
          className={`mt-4 font-condensed font-bold uppercase leading-[0.98] ${compact ? "text-4xl" : "text-5xl sm:text-6xl"}`}
        >
          The Pittsburgh GRYT Hat
        </h2>
        <p className="mt-4 text-lg">Black on black. Gold where it counts.</p>
        <p className="mt-6 font-mono text-3xl">$30</p>
        <p className="mt-2 text-base text-foreground/80">
          $5 US shipping per order, or free Saturday pickup.
        </p>
        {!compact && !homepage && (
          <div className="mt-6 border-y border-foreground/15 py-5">
            <p className="font-mono text-sm">{capStockLabel(remaining)}</p>
            <p className="mt-2 text-sm text-foreground/75">One size. Adjustable. Limited to 75.</p>
          </div>
        )}
        <Link
          to="/shop/pittsburgh-cap"
          className="mt-7 inline-flex min-h-14 w-full items-center justify-center bg-blue px-6 font-semibold text-ink transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground sm:w-auto"
        >
          {homepage ? "Shop the hat" : "See the cap"}
        </Link>
        <p className="mt-5 text-sm">The run stays free. Gear is optional.</p>
      </div>
    </section>
  );
}
