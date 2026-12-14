import { createFileRoute } from "@tanstack/react-router";
import { PaymentFrame, TestPaymentForm } from "@/components/payments/TestPaymentPage";
import { getTestCatalog } from "@/lib/test-payments.functions";
import { paymentHead, usd } from "@/lib/test-payment-rules";
import { paymentProductMedia } from "@/lib/payment-product-media";
export const Route = createFileRoute("/shop_/checkout")({
  head: () =>
    paymentHead("Hat checkout", "Separate checkout for GRYT hats. Shopify remains unchanged."),
  loader: () => getTestCatalog({ data: { slug: "" } }),
  component: Page,
});
function Page() {
  const { products } = Route.useLoaderData();
  return (
    <PaymentFrame title="Hat checkout">
      <p className="text-foreground/75">Separate checkout. Your Shopify cart is unchanged.</p>
      {products.length === 0 ? (
        <p className="mt-8">No products are available.</p>
      ) : (
        products.map((product) => (
          <section key={product.id} className="mt-8 border-t border-foreground/25 pt-8">
            {paymentProductMedia(product.sku) && (
              <img
                src={paymentProductMedia(product.sku)?.url}
                alt={paymentProductMedia(product.sku)?.alt}
                width={1500}
                height={2000}
                className="aspect-[3/4] w-full max-w-sm object-cover"
                style={{ filter: "none" }}
              />
            )}
            <h2 className="mt-5 font-condensed text-3xl uppercase">{product.name}</h2>
            <p className="mt-2 text-xl text-foreground">{usd(product.amount_cents)}</p>
            <p className="mt-2 text-sm text-foreground/70">{product.sku}</p>
            {product.remaining !== null && (
              <p className="mt-2">
                {product.remaining === 0
                  ? `All ${product.edition_size} are gone.`
                  : `${product.remaining} of ${product.edition_size} left`}
              </p>
            )}
            <TestPaymentForm
              type="merch"
              itemId={product.id}
              amount={product.amount_cents}
              remaining={product.remaining}
              shippingCents={product.shipping_cents}
            />
          </section>
        ))
      )}
    </PaymentFrame>
  );
}
