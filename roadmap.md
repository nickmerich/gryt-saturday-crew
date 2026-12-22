# Roadmap

## Channel consistency
- [x] Align FAQ and homepage plan distance; add homepage waiver, short founder line and existing contact email.
- [x] Verified homepage links, distance copy and FAQ answer at 390px and 1280px; no overflow or page errors. No RSVP or email sent.
- [x] Add one Facebook link using the owner's exact URL.
- [x] Keep existing waiver prompts and legal wording unchanged, as confirmed by owner.
- [ ] Update Facebook description and Instagram bio. No connected accounts available; provide matching copy for owner to paste.

## Homepage past runs archive
- [x] Add paged schedule history with date, recorded pace/weather and dated photos; missing facts are explicitly marked, cancelled and unfinished dates excluded.
- [x] Verified 390px/1280px archive, six older dates per click, report links and no overflow/runtime errors; three archive tests and 20 occurrence tests passed, build OK. No signup or email sent; preview only.
- [ ] Fill historical pace/weather/photos. Waiting on owner: no saved run notes or dated photo mapping supplied.

## Homepage LCP
- [x] Confirm homepage LCP p75 of 3.23 seconds across 76 readings; inspect actual LCP image and blocking partner loader.
- [x] Add smaller responsive AVIF versions of the approved photo, with WebP fallback and matching high-priority preload; defer partner data behind its own loading boundary.
- [x] Verified 390px/1280px photo loading, exactly one selected AVIF request, decoded WebP fallback, partner display, RSVP navigation and no overflow; build OK and 31 schedule/partner regressions passed. Photo payload falls from 301,418 to 82,908 bytes on 2x phones and 499,678 to 238,109 bytes on desktop. Preview only; real-visitor LCP improvement needs post-publish readings.

## Live separate payments
- [x] Enable environment-scoped checkout, webhook receipts and admin views; verified inactive sandbox test event and expired sandbox test package remain absent from live admin.
- [x] Configure live tax head office and webhook events; verified all seven managed hat/support prices synced to live, hat tax code correct and no registrations added. Account descriptor and receipt-email updates rejected by Stripe: owner must set these in live Stripe settings.
- [x] Preview build OK; 16 payment/access/webhook tests, 13 Shopify tests and three browser regressions passed; lint and basic security scan passed. Published and verified support/hat live cs_live checkout opened on grytrunclub.com and cancelled without paying. Event/private-link pages loaded and stayed closed.
- [ ] Verify live event and partner checkout opening. Blocked: no active live event or live partner package is supplied; sandbox test event remains inactive and TEST Partner package expired. Create genuine live records in payment desk before verifying these flows.

## Separate test-only payments
- [x] Save supplied registered business address to sandbox tax settings; hat payment paid, shipping $0, automatic_tax complete with $0 calculated tax. Sandbox has no tax registrations; none invented or added.
- [x] Grant confirmed merichnick@gmail.com organizer access via existing server allowlist; create and pay $15 test-event (capacity 10) and $250 TEST Partner package, then deactivate event and expire private link. UI and database cleanup verified.
- [x] Unblock hat test checkout and complete purchase after saving registered sandbox head office; all four payment types reached Thank You and paid rows read back in the private payment desk and database. No live account changes or publishing.
- [x] Protect the shared form from pre-hydration GET submission, verify support/hat loading, visible failures and retries, and inactive-event/private-link gates. Signed-in $10 support card payment reached /thank-you and payments status paid in sandbox. Three browser tests, seven payment-rule tests, thirteen Shopify tests and lint passed; preview build OK. Event/partner checkout creation remains unverified without an active event or private link.
- [x] Add isolated support, hat checkout, inactive ticket event and private partner payment links using the existing managed Stripe sandbox.
- [x] Add private payment management, signed webhook records and atomic ticket/package reservations without touching Saturday RSVP, waiver or Shopify. Test webhook subscriptions updated only.
- [x] Verify 375/390/1440px pages without overflow or runtime errors, support/monthly Stripe mounting and cancellation, inactive-event/private-link protection, 7 payment tests and 13 Shopify tests. New-file lint and preview build passed.
- [x] Complete hat/ticket/partner/support card test purchases and admin create/cleanup verification. Eleven payment/access tests, thirteen Shopify tests, three checkout browser tests and changed-file lint passed; preview build OK. Monthly support and ACH not retested in this verification.
- [ ] Confirm Stripe receipt-email settings and set account statement descriptor to GRYT RUN CLUB. Blocked: Stripe rejects account settings updates through the available connection; owner must configure these in Stripe live settings. One-time checkout supplies receipt_email; monthly receipt setting remains unverified.

## Executive producer story
- [x] Add approved origin story to About, text-only Music Nerd footer credit and factual llms line; verified 375/390/1440px without overflow or runtime errors, RSVP destination, waiver form and plain-text llms response. Build OK. Preview only; C.Y. quote excluded. No RSVP submitted or auth changes.

## Founding member hat
- [x] Verify Shopify price $30 and active status; update renamed product handle, current API and automatic inventory display out of 100.
- [x] Superseded by the owner’s single-product shop request: Founding Member Hat public listing is removed; Shopify and historical records remain untouched.

## Recap graphic page
- [x] Tested touch editing at 320/360/375/390/414/430px; fixed 36px sharing/reset buttons to 48px, stacked mobile actions and enlarged consent checkbox. Photo adjustments, download and reset pass at all six widths without overflow or runtime errors. Build OK; external sharing untested. Preview only.
- [x] Enlarge editing controls to 48px, stack numeric fields on phones and label units/photo movement clearly; verified upload, zoom, reset, remove and no overflow at 375/390/1440px. Build OK; preview only.
- [x] Polish recap headings, contrast, fields, shared controls and compact preview; remove duplicate style selector and fix phone navigation overflow. Verified manual edit, PNG download and reset at 375/390/1440px; build OK. Saved data and graphic templates unchanged; external account import/share upload untested. Preview only.

## GRYT 100 runner highlights
- [x] Add accessible photo-load fallback, preserving photo dimensions and readable highlights at 375/1440px; all three full-story destinations verified. Preview only.
- [x] Add Meet all runners beneath highlights, descriptive photo text and inverse-color keyboard focus; verified all three destinations and focus at 375/1440px without overflow. Build OK; preview only.
- [x] Refine hierarchy with results beneath names, 16px body text, stronger contrast and 44px story links; verified 375/390/1440px without overflow, both story targets and minimum text contrast 12.25:1. Build OK; preview only.
- [x] Replace the homepage first-Saturday section with Laura and Nick's public runner stories, real photography, concise labels and supporting details.
- [x] Verify loaded photography, Laura's story link, removed old section and phone/desktop layout without overflow; build OK. Preview only, no publishing.

## Homepage simplification
- [x] Focus homepage on the run, RSVP, arrival steps, weather and approved trail map; link to secondary pages.
- [x] Check simplified homepage on phone and desktop: no horizontal overflow, RSVP anchor and mobile menu verified; build OK. No real sign-up submitted.

## Partners page
- [x] Add private partner approval, logo upload and inquiry inbox using existing admin access.
- [x] Add public partners page, conditional homepage strip, footer and sitemap links.
- [x] Verify public approval/privacy/form rules and phone/desktop layouts. Preview only.
- [ ] Verify admin editing, upload and status/CSV end-to-end: blocked by available test account lacking existing admin permission.
- [x] One-step SVG/PNG logo upload with preview; homepage tile shows the logo.

## Saturday Lives Online brief
- [ ] Waiting on owner: PR #52 not merged here (BringAFriend, library.ts missing) and gryt_inquiries table not in the database.

## Phase 1 — Saturday tools
- [x] Saturday weather widget (NWS forecast for 7:00 AM at the Valley Brook lot)
- [x] Rain/wind alert state on the weather widget
- [x] Montour Trail route map (Leaflet + OSM), parking pin, turnaround markers
- [x] Selectable 3 mi / 5 mi / 10K routes, each with its own elevation profile
- [x] Mobile-first layout for both, quick to read Saturday morning
- [x] Strava club stats component (miles, members, recent group runs)
- [ ] Live Strava club data — blocked: needs STRAVA_CLUB_REFRESH_TOKEN. Client ID/secret are saved; the token needs a one-time approval at /admin/strava/connect.
- [x] Saturday attendance streaks from confirmed check-ins (src/lib/streaks.ts, shown on /admin/checkin and the homepage once check-ins exist)

## Music Tectonics event page
- [x] /music-tectonics page, RSVP form, success state (announced to screen readers, focus moves to it), admin view + consent-only CSV
- [x] Verify success state, details, calendar download and badge reminder on phone and desktop

## Pittsburgh Cap
- [x] Phase 1 inventory/payment implementation and Phase 2 product page are now released under December 14 approval, superseding the initial sandbox-only gate.
- [ ] Optional remaining Phase 1 audit: owner’s numbered checklist is still missing; last-unit concurrency and authenticated editing were not exercised in this turn. No stock reset or additional paid tests are requested.

## Pittsburgh Cap product page and live availability
- [x] Create photo-led /shop/pittsburgh-cap with shipping/pickup and existing Stripe checkout.
- [x] Enable only the live Pittsburgh Cap row at $30 with $5 shipping and 75-unit limit.
- [x] Add shop/home links, order confirmation and product SEO/tracking; preserve founding cap and Shopify.
- [x] Verify mobile/desktop and regression tests.
- [x] Verified live $35 checkout ($30 cap plus $5 shipping), cancelled without paying; live count is 74 after one existing paid order.
- [x] Published after approved checks; verified plain custom-domain product page, shop and support at 390/1440px.

- [x] Hardened Vite mode-specific Stripe selection and excluded inventory pages from prerendering. Live checkout and current stock verified on the custom domain.

## Single-product shop polish
- [x] Remove the Founding Member Hat listing and public waitlist promotion; preserve private records and Shopify.
- [x] Polish the Pittsburgh Cap shop feature and restrict public hat checkout listings to that SKU.
- [x] Verified 375/390/1440px shop, loaded photo, price/shipping, product/gallery navigation, default checkout and retired SKU exclusion without overflow or page errors. 25 cap/payment/webhook tests and 13 Shopify tests passed, changed-file lint passed and preview build OK. No payments created; preview only.

## Live run calendar
- [x] Add upcoming canonical Saturday dates, times, next-run RSVP, calendar links and hero countdown link; preserve monthly calendar.
- [x] Verified 390px/1280px countdown-to-calendar and RSVP navigation, real monthly ICS download and no overflow; 24 schedule/calendar tests passed, build OK. Preview only; no real RSVP or email.

## Saturday list and run-day email
- [x] Save pace with each Saturday RSVP, require email, show pace in roster, confirmation and owner alert; one real test signup saved and both emails sent, then removed.
- [x] Owner confirmed the run-day email goes only to that Saturday's RSVPs. Private /admin/saturday-list shows them with pace and sends one run-day email per runner, from 24 hours before the run until it ends.

## Homepage reset (Dec 17, 2026)
- [x] Crest hero with Oswald headline, one RSVP button and next run from the schedule; countdown and stat bar removed.
- [x] Order: collage, ritual, RSVP ("I'm in."), one plan block with weather and Strava route link, hat, quiet partner link; comparison essay replaced by short close and two guide links; footer credit removed.
- [ ] Replace the header crest with a clean logo master. Blocked: the only large crest in the project is the Lovart export the owner rejected; waiting on the owner's file.
