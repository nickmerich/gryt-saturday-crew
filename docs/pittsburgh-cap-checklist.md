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

## December 14 product page and live launch
- The owner superseded the sandbox-only hold and requested the product page with live $30/$5 shipping, then explicitly approved publishing after testing.
- The live Pittsburgh row is enabled with the existing 75-unit cap; Founding Member Cap and sandbox records remain separate and unchanged.
- Product gallery, SKU-selected checkout, quantity/shipping handoff, real stock labels, product metadata/sitemap, shop feature, small homepage tile and order confirmation are added. No new checkout form or payment provider.
- 375/390/768/1440px product/gallery checks passed without horizontal overflow. Preview correctly uses sandbox stock, not the live count.
- Two-cap sandbox checkout displayed $65 ($60 items plus one $5 shipping fee), was opened without paying, then cancelled. Free pickup selection carries through.
- Shopify outage regression passed at 375/1440. The original Founding Member Cap Stripe purchase link remains; empty Shopify cart and outage box stay hidden.
- Mobile sticky purchase bar and original paid sandbox order confirmation ($35) passed. No additional paid test transaction.
- 22 stock/payment/webhook tests and 13 Shopify tests passed; changed-file ESLint has no errors. Last-unit concurrency and authenticated admin editing remain outside this turn's browser verification.
- The first publish served the page but incorrectly used sandbox inventory. Found Vite config copying development VITE_* tokens into process.env before production mode selection. Excluded public VITE_* values from that server-only copy; explicit Vite development/production configuration checks now pass (sandbox/live respectively). Re-publishing is required.
- An inherited development Stripe token also takes precedence over mode-specific files. Clear only that public token in Vite configuration so the managed development/production files are authoritative. Configuration checks pass even with Bun's inherited sandbox token present.
- Public custom-domain checkout was verified in LIVE Stripe at $35 before tax ($30 cap plus $5 shipping), no card entered; cancelled successfully. Product HTML still showed the build-time sandbox stock snapshot. Excluded /shop, /shop/checkout and /shop/pittsburgh-cap from prerendering and made payment-catalog reads no-store so live stock is read per request.
