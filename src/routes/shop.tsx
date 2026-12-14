import { createFileRoute } from "@tanstack/react-router";
import { SiteNav, SiteFooter } from "@/components/site/Chrome";
import { useState } from "react";
import { CapDrop } from "@/components/shop/CapDrop";
import { PittsburghCapFeature } from "@/components/shop/PittsburghCapFeature";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { useCartSync } from "@/hooks/useCartSync";
import { Toaster } from "@/components/ui/sonner";
import { getTestCatalog } from "@/lib/test-payments.functions";
import { useQuery } from "@tanstack/react-query";
import { fetchCapVariant } from "@/lib/shopify-storefront";
import { CAP_BINDING } from "@/lib/shopify-cap";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Cap · GRYT Run Club" },
      {
        name: "description",
        content:
          "Shop the Pittsburgh Cap for $30 plus $5 US shipping or free Saturday pickup. The Founding Member Cap keeps free US shipping. Runs stay free.",
      },
      { property: "og:title", content: "Cap · GRYT Run Club" },
      {
        property: "og:description",
        content:
          "The Pittsburgh Cap: $30, $5 US shipping or free Saturday pickup. Founding Member Cap: $30 with free US shipping. Runs stay free.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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
  const { data: shopify } = useQuery({
    queryKey: ["gryt-cap-variant", CAP_BINDING.releaseApproved],
    queryFn: fetchCapVariant,
    enabled: CAP_BINDING.releaseApproved,
    staleTime: 60000,
    retry: 1,
  });
  useCartSync();
  const [cartOpen, setCartOpen] = useState(false);
  return (
    <div className="bg-background text-foreground min-h-screen">
      <SiteNav />
      <main className="px-5 sm:px-8 md:px-12 py-14 md:py-20 max-w-[1180px] mx-auto">
        <div className="flex items-start justify-between gap-4 mb-3">
          <p className="eyebrow text-foreground">GRYT · SHOP</p>
          {shopify && <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />}
        </div>
        <h1 className="display-condensed uppercase text-[clamp(38px,6.4vw,76px)] leading-[0.92] mb-4">
          Wear the work.
        </h1>
        <p className="text-foreground/70 max-w-[520px] mb-10">
          The run is free and always will be. This is just kit.
        </p>
        <PittsburghCapFeature
          remaining={products.find((p) => p.sku === "GRYT-PGH-CAP-01")?.remaining}
        />
        <div className="mt-14">
          <CapDrop onAdded={() => setCartOpen(true)} />
        </div>
      </main>
      <SiteFooter />
      <Toaster position="top-center" />
    </div>
  );
}
