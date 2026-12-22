import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { PaymentFrame } from "@/components/payments/TestPaymentPage";
import { Button } from "@/components/ui/button";
import { readTestResult } from "@/lib/test-payments.functions";
import { paymentHead } from "@/lib/test-payment-rules";
import { usd } from "@/lib/test-payment-rules";
import { RUN_LOCAL_START } from "@/lib/run-schedule";
import { MEET_ADDRESS } from "@/lib/montour-route";
import { useEffect } from "react";
import { track } from "@/lib/analytics";
export const Route = createFileRoute("/thank-you")({
  head: () => paymentHead("Payment result", "Your GRYT payment status."),
  validateSearch: (search: Record<string, unknown>) => ({
    session_id:
      typeof search.session_id === "string" &&
      /^cs_(test|live)_[A-Za-z0-9_]+$/.test(search.session_id)
        ? search.session_id
        : "",
  }),
  component: Page,
});
function Page() {
  const { session_id } = Route.useSearch();
  const read = useServerFn(readTestResult);
  const q = useQuery({
    queryKey: ["test-payment-result", session_id],
    queryFn: () => read({ data: { sessionId: session_id } }),
    enabled: Boolean(session_id),
    retry: false,
    refetchInterval: (query) =>
      query.state.data && "recorded" in query.state.data && !query.state.data.recorded
        ? 3000
        : false,
  });
  const result = q.data && !("error" in q.data) ? q.data : null;
  useEffect(() => {
    if (result?.status !== "paid" || result.order?.type !== "merch") return;
    try {
      const key = `gryt-purchase-${session_id}`;
      if (localStorage.getItem(key)) return;
      track("purchase", {
        transaction_id: session_id,
        currency: "USD",
        value: (result.order.amountTotal ?? 0) / 100,
        fulfillment: result.order.fulfillment,
        items: [
          {
            item_id: result.order.itemId || "",
            item_name: result.order.item,
            price: result.order.unitPrice,
            quantity: result.order.quantity,
            fulfillment: result.order.fulfillment,
          },
        ],
      });
      localStorage.setItem(key, "1");
    } catch {
      /* Storage can be unavailable; payment confirmation stays readable. */
    }
  }, [result, session_id]);
  return (
    <PaymentFrame
      title={
        result?.status === "paid"
          ? "Thank you."
          : result?.status === "pending"
            ? "Payment pending."
            : "Payment status"
      }
    >
      <div role="status" className="text-lg text-foreground/85">
        {!session_id
          ? "No valid checkout was provided."
          : q.isLoading
            ? "Checking your payment..."
            : q.error || (q.data && "error" in q.data)
              ? "Payment status could not be confirmed. Contact nick@grytrunclub.com."
              : result?.status === "paid"
                ? `Your payment is confirmed.${result.recorded ? " Recorded in the payment desk." : " Waiting for the payment record to arrive."}`
                : result?.status === "pending"
                  ? "Your bank payment was submitted. It is not paid until funds settle."
                  : "Checkout was not completed. You can return and try again."}
      </div>
      {result?.status === "paid" && result.order?.type === "merch" && (
        <section className="mt-7 border-y border-foreground/20 py-6" aria-label="Your cap order">
          <h2 className="font-condensed text-3xl">{result.order.item}</h2>
          <p className="mt-3">
            Quantity {result.order.quantity} · Total {usd(result.order.amountTotal ?? 0)}
          </p>
          <p className="mt-4">
            {result.order.fulfillment === "shipping"
              ? "We’ll ship it to the address you entered at checkout."
              : "Grab it at a Saturday run. Tell whoever is leading that you bought a cap."}
          </p>
          {result.order.fulfillment === "pickup" && (
            <p className="mt-3">
              Saturdays · {RUN_LOCAL_START} · {MEET_ADDRESS}
            </p>
          )}
        </section>
      )}
      <Button asChild className="mt-8 min-h-12">
        <a href={result?.returnPath || "/support"}>Return to where you started</a>
      </Button>
    </PaymentFrame>
  );
}
