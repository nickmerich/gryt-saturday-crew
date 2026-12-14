import { createFileRoute } from "@tanstack/react-router";
import { SiteNav, SiteFooter } from "@/components/site/Chrome";
import { PittsburghCapFeature } from "@/components/shop/PittsburghCapFeature";
import { getTestCatalog } from "@/lib/test-payments.functions";
import { PITTSBURGH_SKU } from "@/lib/pittsburgh-cap";
import social from "@/assets/pittsburgh-cap/pittsburgh-gryt-hat-preview.jpg.asset.json";
import { siteUrl } from "@/lib/site";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop The Pittsburgh GRYT Hat · GRYT Run Club" },
      {
        name: "description",
        content:
          "The Pittsburgh GRYT Hat. Black and gold. 75 made. $30 plus $5 US shipping per order, or free Saturday pickup. Runs stay free.",
      },
      { property: "og:title", content: "Shop The Pittsburgh GRYT Hat · GRYT Run Club" },
      {
        property: "og:description",
        content:
          "One cap. Pittsburgh roots. $30 plus $5 US shipping per order, or free Saturday pickup.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: siteUrl(social.url) },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: siteUrl(social.url) },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: async () => {
    try {
      return await getTestCatalog({ data: { slug: "" } });
    } catch {
      return { products: [] };
    }
  },
  component: ShopPage,
});

function ShopPage() {
  const { products } = Route.useLoaderData();
  return (
    <div className="bg-background text-foreground min-h-screen">
      <SiteNav />
      <main className="px-5 sm:px-8 md:px-12 py-14 md:py-20 max-w-[1180px] mx-auto">
        <p className="eyebrow text-foreground mb-4">GRYT · SHOP</p>
        <h1 className="display-condensed uppercase text-[clamp(38px,6.4vw,76px)] leading-[0.92] mb-4">
          Wear the work.
        </h1>
        <p className="text-foreground/75 max-w-[520px] mb-10 text-base sm:text-lg">
          One cap. Pittsburgh roots. The run is free and always will be.
        </p>
        <PittsburghCapFeature
          remaining={products.find((p) => p.sku === PITTSBURGH_SKU)?.remaining}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
