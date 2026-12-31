# GRYT Run Club design checks

Read `AGENTS.md` first. These checks add to it and never override it. Judge every page by what a runner can find, read and do.

## Lead with the crew
- Real, approved crew photos only. The supplied crest and wordmark come from the shared BrandMarks components, unchanged.
- A first-timer should find the facts fast: Saturday, 7:00 AM, 212 Valley Brook Road, McMurray, PA 15317. Free. All paces.
- Write plainly. No invented proof, stock art, em dashes or forced local slang. No repeated slogans.

## Respect the homepage
- Keep the owner's section order. No countdowns, stats or sponsor strips.
- The free Saturday RSVP stays the primary action.
- The hero's RSVP button and next-run line fit the first screen. Check 390x844, 1024x768 and 1366x768, not only tall desktops.
- The crew photo is the hero. No shader, WebGL or 3D backgrounds.

## Design for the surface
- Oswald for headlines, Inter for reading, light paper and ink.
- Baby blue is for fills, rules and highlights. Never small text on paper: blue on white is 1.71:1, ink on blue is 11:1.
- Body copy at 4.5:1 or better, large type and control edges at 3:1 or better. Check hover, error and focus, not only the resting state. A hover that changes the background must change the text with it.
- One recipe per action. A primary button looks the same on every page.
- The RSVP button reads "RSVP for Saturday" and uses `.btn-primary`. On ink bands (hero, phone RSVP bar) keep the same type and fill, with a hover that stays visible on ink.
- Every RSVP link lands on the form (`/#join`), never the top of the homepage.

## Make the path obvious
- One H1, ordered subheads, a working skip link past the navigation.
- Links go places, buttons do things, FAQs use native disclosure.
- Standalone touch targets at least 44px each way. Icon controls have names.
- Focus is always visible: ink ring on light surfaces, `on-dark` on ink bands, `on-light` for a white card inside an ink band.

## Make forms recoverable
- Visible linked labels, real input types and autofill, 16px fields on phones, named option groups.
- Say what went wrong next to where it went wrong, announce it, and keep what the runner typed.
- Loading, could not load, empty and success are four different states. Never show "nothing yet" when the truth is "could not load".
- Never change how a form submits in order to restyle it.

## Let content fit
- Stack columns before long Oswald words collide. Long names, links and headings wrap.
- Number columns use tabular figures.
- Images reserve their space, carry useful alt text (or empty alt when decorative), and only the hero loads eagerly.

## Move quietly
- Animate transform and opacity. Name the properties; never `transition-all`.
- Use the shared curves `--ease-gryt-out`, `--ease-gryt-in-out`, `--ease-gryt-drawer`. Do not redefine Tailwind's `--ease-out`.
- Press feedback is the house 1px press. Hover effects only on devices that hover.
- Content stays visible before hydration and with reduced motion on.
- No new runtime dependency for animation.

## Before review
- Check 390, 768 and 1440 wide, keyboard only, zoomed, with long strings and with empty results. Compare real screenshots.
- Never submit real test data.
- Keep RSVP, waiver, sign-in, check-in, payments, analytics, queries, public URLs and metadata as they are.
- Work on a review branch and open a draft pull request. Never push to a Lovable-synced branch.

## Further reading
These repositories and galleries informed the checks. They are references, not dependencies, and nothing from them is copied into this repo.

- ThinkUI: https://github.com/Dionisselami/thinkui
- Animatix: https://github.com/Dionisselami/animatix-skill
- Emil Kowalski skills: https://github.com/emilkowalski/skills
- Motion Primitives: https://github.com/ibelick/motion-primitives
- Impeccable: https://github.com/pbakaus/impeccable
- Taste Skill: https://github.com/Leonxlnx/taste-skill
- No Slop UI: https://github.com/LeoStehlik/no-slop-ui
- Hallmark: https://github.com/Nutlope/hallmark
- Vercel Agent Skills: https://github.com/vercel-labs/agent-skills
- Magic UI: https://github.com/magicuidesign/magicui
- Awesome DESIGN.md: https://github.com/VoltAgent/awesome-design-md
- Anthropic Skills: https://github.com/anthropics/skills
- Dimensional Drawing: https://github.com/enesozturk/dimensional-drawing
- GSAP Skills: https://github.com/greensock/gsap-skills
- Logo Design Skill: https://github.com/kaankiziltug/logo-design-skill
- UI UX Pro Max Skill: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- CTA Gallery (call-to-action screenshots): https://www.cta.gallery/
- Refero Styles (editorial website systems): https://styles.refero.design/design-styles/editorial-websites

GRYT design tokens and component recipes live in `DESIGN.md`.
