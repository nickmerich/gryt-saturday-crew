# GRYT flows to re-check after visual changes (internal, not served)

1. Homepage: hero photo + "RSVP this Saturday", header links, mobile menu opens/closes.
2. Saturday RSVP form (#join): field labels readable, validation messages visible. No real submit.
3. Inline waiver: fields, guardian section for minors, error states readable.
4. Reviews: /review form rating, validation, success state; homepage "What runners say" only for approved reviews.
5. Resources: /resources cards, an article page, pace calculator.
6. Shop: /shop cap gallery, "Buy with Stripe" leads to /shop/checkout; checkout form loads (no payment).
7. Support: /support amount buttons and form (no payment).
8. Footer links, focus rings on links/buttons, loading/error text.
9. Admin pages render readable when signed out (access denial unchanged).
10. Checks: no horizontal overflow at 375/390/1440, no white-on-white text, no pale-blue small text, logos visible.

## Saturday check-in (mock the API; never check in for real on grytrunclub.com)

11. Runner /checkin from the rotating QR: name, email or phone, First time Yes/No required, "Did someone bring you?" optional, privacy line and /waiver link visible. Success says "You're in", first name and run number; first-timers are told to find the clipboard for a buddy. Before the database update, success also says the first-time answer did not save.
12. Runner /checkin?s=DAYCODE from the printed sign: works only on that run's date, 6:00 to 10:00 AM New York time. Code is stripped from the address bar. Expired, not-a-run-day and outside-window copy readable.
13. Runner no signal: failed submit shows "Could not reach us. Sign the clipboard and you are still counted." Returning visit prefills details; "Not you? Clear these details" empties them.
14. Owner /admin/checkin signed out or non-admin: sign-in or denial, no data.
15. Owner run selector: defaults to today's run (stays on that Saturday all day), lists the last few Saturdays, cancelled dates blocked. Every read and write uses the selected date.
16. Owner Trailhead mode: large rotating QR, Here now and First-timers counts, first-timers list with who brought them.
17. Owner paper entry: Enter adds, focus returns to Name, matching email or phone plus name updates the scanned row instead of duplicating. Same email or phone with a different name asks: different person (own row), same person (update), or cancel.
18. Owner headcount and score: named of counted vs 90% target; totals here, first-timers, walk-in/paper, no waiver. Without the database update, a notice reads "First-timer tracking needs the database update" and headcount save says so.
19. Owner Monday list: first-timers with contact and bringer, bringers list, Copy list gives plain text.
20. Print /admin/checkin/sign?date= (letter portrait, one page) and /admin/checkin/sheet?date= (letter landscape, one page, 18 rows, footer headcount, late arrivals, typed-in, initials). Toolbar hidden in print. Print is disabled until the sign's QR has loaded for the selected date, and Ctrl+P before then prints a warning, not a sign. Print the real sign from grytrunclub.com after publishing.
