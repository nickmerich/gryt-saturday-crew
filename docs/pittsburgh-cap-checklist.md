# Pittsburgh Cap: inspection and release gate

## Existing behavior to preserve
- Checkout and the public catalog select the environment from the managed publishable token.
- The Founding Member Cap currently has one shared active $30 row, no environment field, and a managed Stripe lookup key.
- Ticket and partner reservations already lock their environment-scoped rows. Merch currently has no inventory reservation branch.
- Hat delivery is currently free US shipping or pickup, with automatic tax and required billing address.
- Webhook validates the item subtotal separately from shipping/tax and preserves paid status on delayed events.
- The payment desk verifies confirmed organizer email server-side. No access changes are needed.
- Saturday RSVP, waiver, support, ticket, partner and Shopify flows remain unchanged.

## Phase 1 checks
- Add defaults preserving the existing live cap row and its ID; add sandbox cap and Pittsburgh sandbox/live rows.
- Enforce 75 units atomically, isolate environments, release failed/expired holds, reject inactive products and excess quantities.
- Charge $5 shipping once per Pittsburgh order, retain free founding-cap shipping and pickup.
- Verify product-specific checkout image/name, and private product inventory/editor/payment links.
- Run payment rules, webhook and checkout regressions; perform sandbox end-to-end checks only.
- Do not publish or change Stripe settings/secrets.

## Gate
The brief references numbered tests 1–12 but none of the three uploaded text files includes them. Seven photos were attached, not nine. Do not start Phase 2 until the required Phase 1 test list is supplied and all checks pass.

## Actual results
- Applied 0018 to the shared Cloud database. The tool also applied previously pending 0017_checkin_first_timer_headcount; no SQL from 0017 was rerun manually.
- Existing live Founding Member Cap retains its original ID, active flag, $30 price and zero shipping. Sandbox copy is active. Pittsburgh Cap sandbox is active at $30/$5 shipping/75 units; live copy is inactive.
- A sandbox 4242 shipping purchase reached /thank-you and read back as paid: item subtotal 3000, total 3500, quantity 1, fulfillment shipping. This sandbox test record remains, so sandbox inventory is now 74 until the owner resets test data.
- Both product-specific photos loaded at 375, 390 and 1440px with no horizontal overflow. Stripe showed GRYT Pittsburgh Cap and $35 total. A separate checkout cancellation released its hold.
- 18 payment/shipping/webhook tests passed; 13 Shopify tests passed with Bun (they are not Vitest files); three existing browser checkout regressions passed. Changed-file ESLint passed. Latest preview build reports build OK.
- Webhook unit test confirms payment-intent persistence. The paid sandbox row delivered through the existing hosted webhook still has a null intent reference, so hosted-webhook deployment/readback is not verified for the new field.
- Last-unit concurrency, failed/expired reservation counting and authenticated admin editing are not yet verified end to end. The numbered Phase 1 checklist was not supplied. Phase 2 was not started, as required by the brief.
- No publishing, no real payment, no keys/settings/webhook endpoint changes. Saturday RSVP, waiver, Shopify and other payment journeys are unchanged.
