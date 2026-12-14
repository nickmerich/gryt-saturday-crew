import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { SiteNav, SiteFooter } from "@/components/site/Chrome";
import { getTestCatalog } from "@/lib/test-payments.functions";
import { CAP_GALLERY, PITTSBURGH_SKU, capStockLabel } from "@/lib/pittsburgh-cap";
import { siteUrl } from "@/lib/site";
import { track } from "@/lib/analytics";
import social from "@/assets/pittsburgh-cap/pittsburgh-gryt-hat-preview.jpg.asset.json";

const description =
  "Black GRYT running cap with a gold crest, gold brim edge and Pittsburgh script. 75 made. $30.";
export const Route = createFileRoute("/shop_/pittsburgh-cap")({
  loader: async () => {
    try {
      return {
        product:
          (await getTestCatalog({ data: { slug: "" } })).products.find(
            (p) => p.sku === PITTSBURGH_SKU,
          ) ?? null,
        unavailable: false,
      };
    } catch {
      return { product: null, unavailable: true };
    }
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: "The Pittsburgh GRYT Hat | GRYT Run Club" },
      { name: "description", content: description },
      { property: "og:title", content: "The Pittsburgh GRYT Hat | GRYT Run Club" },
      { property: "og:description", content: description },
      { property: "og:type", content: "product" },
      { property: "og:image", content: siteUrl(social.url) },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content: "The Pittsburgh GRYT Hat with embroidered bear crest and gold GRYT CLUB lettering",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: siteUrl(social.url) },
    ],
    links: [{ rel: "canonical", href: siteUrl("/shop/pittsburgh-cap") }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Product",
          name: "The Pittsburgh GRYT Hat",
          description,
          image: CAP_GALLERY.map((p) => siteUrl(p.url)),
          sku: PITTSBURGH_SKU,
          brand: { "@type": "Brand", name: "GRYT Run Club" },
          ...(loaderData?.product && {
            offers: {
              "@type": "Offer",
              priceCurrency: "USD",
              price: "30.00",
              url: siteUrl("/shop/pittsburgh-cap"),
              availability:
                loaderData.product.remaining === 0
                  ? "https://schema.org/SoldOut"
                  : "https://schema.org/InStock",
            },
          }),
        }),
      },
    ],
  }),
  component: Page,
  errorComponent: () => (
    <div className="min-h-screen bg-background px-6 py-20 text-foreground">
      <h1 className="text-3xl">The cap page could not load.</h1>
      <p className="mt-4">Please reload and try again.</p>
      <Link to="/shop" className="mt-6 inline-block underline">
        Back to shop
      </Link>
    </div>
  ),
  notFoundComponent: () => (
    <div className="p-10">
      <h1>Cap not found</h1>
      <Link to="/shop">Back to shop</Link>
    </div>
  ),
});

function Page() {
  const hydrated = useHydrated();
  const { product, unavailable } = Route.useLoaderData();
  const [quantity, setQuantity] = useState(1);
  const [fulfillment, setFulfillment] = useState<"shipping" | "pickup">("shipping");
  const [slide, setSlide] = useState(0);
  const [showBar, setShowBar] = useState(false);
  const gallery = useRef<HTMLDivElement>(null);
  const buy = useRef<HTMLDivElement>(null);
  const remaining = product?.remaining;
  const canBuy = Boolean(product && remaining !== 0);
  useEffect(() => {
    track("view_item", {
      currency: "USD",
      value: 30,
      items: [
        { item_id: PITTSBURGH_SKU, item_name: "The Pittsburgh GRYT Hat", price: 30, quantity: 1 },
      ],
    });
    const observer = new IntersectionObserver(([entry]) =>
      setShowBar(Boolean(entry && !entry.isIntersecting && entry.boundingClientRect.top < 0)),
    );
    if (buy.current) observer.observe(buy.current);
    return () => observer.disconnect();
  }, []);
  const button = (mobile = false) =>
    canBuy ? (
      <Link
        to="/shop/checkout"
        search={{ sku: PITTSBURGH_SKU, quantity, fulfillment }}
        className="flex min-h-14 items-center justify-center px-6 text-base font-bold text-ink focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2 hover:brightness-110"
        style={{ background: "#E5AF36" }}
      >
        {mobile ? "Get the cap · $30" : "Get the cap"}
      </Link>
    ) : (
      <button disabled className="min-h-14 w-full border border-current px-6 opacity-70">
        {unavailable ? "Check back shortly" : remaining === 0 ? "Sold out" : "Not available"}
      </button>
    );
  const details = [
    {
      photo: CAP_GALLERY[1]!,
      title: "The crest",
      text: "The bear is stitched black on black. You notice it up close. GRYT CLUB is gold, so you can spot each other from across the trail.",
    },
    {
      photo: CAP_GALLERY[2]!,
      title: "One gold line",
      text: "A single gold edge on the brim. That's the whole flex.",
    },
    {
      photo: CAP_GALLERY[4]!,
      title: "Pittsburgh, on the side",
      text: "Small gold script on the side panel. Where we run, where this started.",
    },
    {
      photo: CAP_GALLERY[6]!,
      title: "Made to run in",
      text: "A light technical cap from BOCO Gear with laser-cut vents on both sides. It's for sweaty miles, not just coffee after.",
    },
  ];
  return (
    <div className="bg-background text-foreground">
      <SiteNav />
      <main>
        <section className="bg-ink text-white" aria-label="The Pittsburgh GRYT Hat">
          <div className="mx-auto grid max-w-6xl md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <div className="min-w-0">
              <div
                ref={gallery}
                aria-label="Cap photo gallery"
                className="flex snap-x snap-mandatory overflow-x-auto"
                onScroll={(e) =>
                  setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))
                }
              >
                {CAP_GALLERY.map((photo, i) => (
                  <img
                    key={photo.url}
                    src={photo.url}
                    alt={photo.alt}
                    width={1440}
                    height={1920}
                    loading={i === 0 ? "eager" : "lazy"}
                    fetchPriority={i === 0 ? "high" : "auto"}
                    className="aspect-[3/4] w-full shrink-0 snap-center object-cover"
                    style={{ filter: "none" }}
                  />
                ))}
              </div>
              <div className="flex justify-center py-3" aria-label="Choose a cap photo">
                {CAP_GALLERY.map((photo, i) => (
                  <button
                    key={photo.url}
                    aria-label={`Show photo ${i + 1}`}
                    disabled={!hydrated}
                    aria-pressed={slide === i}
                    className="grid size-11 place-items-center focus-visible:outline-2 focus-visible:outline-white"
                    onClick={() => {
                      gallery.current?.scrollTo({
                        left: i * gallery.current.clientWidth,
                        behavior: "instant",
                      });
                      setSlide(i);
                    }}
                  >
                    <span
                      className={`size-2 rounded-full ${slide === i ? "bg-white" : "border border-white"}`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div className="self-start px-6 py-10 md:sticky md:top-20 md:p-10 lg:p-14">
              <p className="font-condensed text-sm tracking-[0.16em]">
                GRYT · PITTSBURGH · 75 MADE
              </p>
              <h1 className="my-5 font-display text-5xl font-bold leading-[1.05] tracking-tight lg:text-6xl">
                The Pittsburgh GRYT Hat
              </h1>
              <p className="text-lg">Black on black. Gold where it counts.</p>
              <p className="mt-7 font-display text-4xl font-bold">$30</p>
              <p className="mt-2 text-sm leading-relaxed">
                + $5 US shipping, or free pickup at a Saturday run
              </p>
              <p role="status" className="mt-6 font-mono text-lg" style={{ color: "#E5AF36" }}>
                {capStockLabel(remaining)}
              </p>
              <label className="mt-6 block">
                Quantity
                <input
                  aria-label="Quantity"
                  type="number"
                  min={1}
                  max={Math.min(10, remaining ?? 10)}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(
                      Math.max(1, Math.min(10, remaining ?? 10, Number(e.target.value) || 1)),
                    )
                  }
                  className="mt-2 min-h-12 w-full border border-white/50 bg-ink px-4 text-white focus-visible:outline-2 focus-visible:outline-white"
                />
              </label>
              <fieldset className="mt-5">
                <legend>Delivery</legend>
                {(["shipping", "pickup"] as const).map((value) => (
                  <label
                    key={value}
                    className="mt-3 flex min-h-12 items-center gap-3 border border-white/40 px-4"
                  >
                    <input
                      type="radio"
                      name="delivery"
                      checked={fulfillment === value}
                      onChange={() => setFulfillment(value)}
                      className="size-5 accent-white focus-visible:outline-2 focus-visible:outline-white"
                    />
                    {value === "shipping" ? "US shipping · $5" : "Saturday pickup · Free"}
                  </label>
                ))}
              </fieldset>
              <div ref={buy} className="mt-6">
                {button()}
              </div>
              <div className="mt-5 space-y-2 text-sm">
                <p>Secure checkout with Stripe</p>
                <p>Ships anywhere in the US</p>
                <p>Or grab it Saturday, no shipping</p>
              </div>
            </div>
          </div>
        </section>
        <div className="mx-auto max-w-5xl px-6 py-16 sm:px-10">
          {details.map((detail, i) => (
            <section key={detail.title} className="mb-16 grid items-center gap-8 md:grid-cols-2">
              <img
                src={detail.photo.url}
                alt={detail.photo.alt}
                width={1440}
                height={1920}
                loading="lazy"
                className={`aspect-[3/4] w-full object-cover ${i % 2 ? "md:order-2" : ""}`}
                style={{ filter: "none" }}
              />
              <div>
                <h2 className="font-display text-3xl font-bold">{detail.title}</h2>
                <p className="mt-5 text-lg leading-relaxed">{detail.text}</p>
              </div>
            </section>
          ))}
          <section className="border-t border-foreground/20 py-12">
            <h2 className="font-condensed text-5xl">75 made</h2>
            <p className="my-6 max-w-2xl text-lg leading-relaxed">
              We ordered 75. The count on this page is the real number left. The run is free and
              always will be. This is just kit. You do not need the gear to be part of the crew.
            </p>
            <div className="max-w-sm">{button()}</div>
          </section>
          <section aria-label="Cap questions" className="border-t border-foreground/20">
            {[
              ["Does it fit me?", "One size with an adjustable strap."],
              [
                "How does shipping work?",
                "$5 flat for US addresses, no matter how many you order. We only ship within the US right now.",
              ],
              [
                "Can I skip shipping?",
                "Yes. Choose Saturday pickup at checkout and grab it at a run.",
              ],
              [
                "Do I need to be a member?",
                "No. There is no membership. Come run with us any Saturday, cap or no cap.",
              ],
            ].map(([q, a]) => (
              <details key={q} className="border-b border-foreground/20 py-5">
                <summary className="min-h-11 cursor-pointer text-lg font-semibold focus-visible:outline-2 focus-visible:outline-blue">
                  {q}
                </summary>
                <p className="mt-3 leading-relaxed">{a}</p>
              </details>
            ))}
          </section>
        </div>
        {showBar && (
          <div
            className="fixed inset-x-0 bottom-0 z-40 border-t border-white/30 bg-ink p-3 text-white md:hidden"
            style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
          >
            {button(true)}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
