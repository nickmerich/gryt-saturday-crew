---
version: "1.0.0"
name: "GRYT Run Club"
description: "Editorial, high-contrast running club design system built on crisp white paper, deep black ink, flat baby blue accents, sharp zero-radius geometry, condensed Oswald display type, and Inter body copy."
colors:
  ink: "#111111"
  paper: "#ffffff"
  blue: "#89cff0"
  blue-tint: "#f1f9fd"
  gold: "#e5af36"
  muted-foreground: "#4a4a4a"
  n-100: "#f5f5f5"
  n-200: "#e0e0e0"
  n-300: "#c0c0c0"
  n-500: "#6b6b6b"
  border: "rgba(17, 17, 17, 0.12)"
typography:
  condensed: "Oswald, Oswald Fallback, Barlow Condensed, system-ui, sans-serif"
  body: "Inter, Inter Fallback, system-ui, sans-serif"
  display-legacy: "Space Grotesk, Space Grotesk Fallback, system-ui, sans-serif"
rounded:
  sm: "0px"
  md: "0px"
  lg: "0px"
spacing:
  container-max: "1180px"
  gutter-mobile: "2.5rem total (1.25rem each side)"
  gutter-tablet: "6rem total (3rem each side)"
  gutter-desktop: "12rem total (6rem each side)"
  nav-height: "68px"
components:
  - primary-button
  - ghost-button
  - site-nav
  - site-footer
  - sticky-rsvp-bar
  - brand-marks
  - faq-details
  - dark-ink-band
  - blue-dot-section
---

# GRYT Run Club Design System (`DESIGN.md`)

## Overview

GRYT Run Club (grytrunclub.com) is a free Saturday morning community run club meeting at 7:00 AM at 212 Valley Brook Road, McMurray, PA 15317. All paces are welcome. No membership required.

The visual system is a stark, editorial black-and-white publication accented by baby blue (`#89cff0`). Every corner is sharp (`0px` radius), depth comes from crisp hairline borders and full-bleed dark ink (`#111111`) bands rather than drop shadows, and real crew photography defaults to grayscale unless a page explicitly opts into color (`body.photos-color`).

This document records the real design tokens, component recipes, and rules extracted directly from this repository (`src/styles.css`, `public/fonts.css`, `src/fonts.css`, `src/components/site/`, `AGENTS.md`, and `docs/design-checks.md`). Every value maps to a file and line in the Source Traceability Appendix.

---

## Colors

### Core Palette

| Token | CSS Variable | Tailwind Utility | Hex / Value | Role and Usage Rules | Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Ink | `--ink`, `--foreground`, `--card-foreground`, `--primary-foreground`, `--ring` | `text-ink`, `bg-ink`, `text-foreground`, `bg-foreground` | `#111111` | Primary text on light surfaces, full-bleed dark bands (hero, RSVP, cap drop), primary button text, default focus ring. | `src/styles.css:10,11,25,27,28,40,52,55,59,61` |
| Paper | `--paper`, `--background`, `--card`, `--vintage` | `bg-paper`, `bg-background`, `text-background` | `#ffffff` | Default page canvas, card background, inverse text on `#111111` dark bands. Note: `--vintage` is aliased to `#ffffff` (`src/styles.css:45`). | `src/styles.css:9,12,15,26,41,45,51,54` |
| Baby Blue | `--blue`, `--primary` | `bg-blue`, `text-blue`, `border-blue`, `bg-primary` | `#89cff0` | Primary CTA fills, rules, section accents, highlights, and focus rings on dark bands. Never use for small text on white (1.71:1 fails WCAG AA). | `src/styles.css:13,24,42,58`; `docs/design-checks.md:16` |
| Blue Tint | `--blue-tint`, `--muted` | `bg-blue-tint`, `bg-muted` | `#f1f9fd` | Subtle tinted surface for callouts, muted panels, and selected option fills. | `src/styles.css:16,22,53,56` |
| Gold (Product Accent) | `--gold` | `text-gold`, `bg-gold`, `border-gold` | `#e5af36` | Scoped strictly to the Pittsburgh GRYT Hat product page (`/shop/pittsburgh-cap`). Not a general site accent. | `src/styles.css:14,43-44` |

### Neutrals and Borders

| Token | CSS Variable | Hex / Value | Role | Source |
| :--- | :--- | :--- | :--- | :--- |
| Muted Foreground | `--muted-foreground` | `#4a4a4a` | Secondary body copy, captions, helper text on `#ffffff` (passes WCAG AA). | `src/styles.css:23,57` |
| Neutral 500 | `--n-500` | `#6b6b6b` | Subtle metadata and muted labels. | `src/styles.css:20,49` |
| Neutral 300 | `--n-300` | `#c0c0c0` | Light neutral divider/rule. | `src/styles.css:19,48` |
| Neutral 200 | `--n-200` | `#e0e0e0` | Subtle neutral border. | `src/styles.css:18,47` |
| Neutral 100 | `--n-100` | `#f5f5f5` | Light gray surface tint. | `src/styles.css:17,46` |
| Hairline Border | `--border` | `rgba(17, 17, 17, 0.12)` | Default 1px structural border across cards, inputs, dividers, and nav. | `src/styles.css:21,60` |

### Contrast and Surface Rules

1. **Baby blue contrast**: `#89cff0` on `#ffffff` has a contrast ratio of 1.71:1. Use baby blue only for filled surfaces with `#111111` ink text (11:1), large display accents on `#111111` dark ink, structural rules/borders, and `.on-dark` focus rings (`docs/design-checks.md:16`).
2. **Dark ink bands**: Any section or container using `bg-ink` (`#111111`) must include the `.on-dark` class so keyboard focus rings switch from `#111111` to `var(--blue)` (`#89cff0`). Nested light surfaces inside dark bands must apply `.on-light` to restore `#111111` focus rings (`src/styles.css:357-359`).
3. **Semantic status colors**: No error, warning, or success tokens are defined in `src/styles.css`. Routes use high-contrast Tailwind light-surface utilities (`text-red-700`, `bg-green-100 text-green-900`, etc.) or `#b23a2e` on light paper.

---

## Typography

### Font Families

All fonts are self-hosted as variable WOFF2 files in `public/fonts/` (`*-latin.woff2` and `*-latin-ext.woff2`) and loaded via `public/fonts.css`, paired with metric-matched local fallback `@font-face` declarations in `src/fonts.css` to minimize layout shift.

| Role | CSS Variable | Stack | Self-Hosted Files and Weights | Status | Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Headings / Display Condensed | `--font-condensed` (alias `--font-display-condensed`) | `"Oswald", "Oswald Fallback", "Barlow Condensed", system-ui, sans-serif` | `oswald-latin.woff2`, `oswald-latin-ext.woff2` (`500` to `700`) | Approved primary heading face | `src/styles.css:30-32`; `public/fonts.css:30-46`; `src/fonts.css:12-27` |
| Body / UI | `--font-body` | `"Inter", "Inter Fallback", system-ui, sans-serif` | `inter-latin.woff2`, `inter-latin-ext.woff2` (`300` to `600`) | Approved body and UI face | `src/styles.css:33`; `public/fonts.css:48-64`; `src/fonts.css:30-45` |
| Display (Legacy) | `--font-display` | `"Space Grotesk", "Space Grotesk Fallback", system-ui, sans-serif` | `space-grotesk-latin.woff2`, `space-grotesk-latin-ext.woff2` (`400` to `700`) | Legacy face still present on secondary routes (see Known Gaps) | `src/styles.css:29`; `public/fonts.css:12-28`; `src/fonts.css:48-62` |

### Type Classes and Hierarchy

The shared stylesheet defines four typography helper classes in `@layer components` (`src/styles.css:151-190`), while individual routes apply Tailwind size utilities and responsive `clamp(...)` sizes (for example `text-[clamp(44px,11vw,88px)]` in `HomeSections.tsx:99`):

| Class | Font | Size | Weight | Line Height | Letter Spacing | Transform | Source |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `.display-condensed` | Oswald (`--font-condensed`) | Route-level utility (e.g. `text-4xl`, `clamp(...)`) | `700` | `0.88` | `0.005em` | `uppercase` | `src/styles.css:162-168` |
| `.eyebrow` | Inter (`--font-body`) | `0.75rem` (`12px`) | `500` | inherited | `0.14em` | `uppercase` | `src/styles.css:152-160` |
| `.display` (legacy) | Space Grotesk (`--font-display`) | Route-level utility | `700` | `1.02` | `-0.035em` | none | `src/styles.css:170-175` |
| `.wordmark` / `.wordmark-ink` | Space Grotesk (`--font-display`) | Route-level utility | `700` | inherited | `-0.05em` | none | `src/styles.css:177-190` |
| Body default (`html, body`) | Inter (`--font-body`) | `1rem` (`16px`) | `400` | inherited | `0` | none | `src/styles.css:72-77` |
| `.btn-primary` | Oswald (`--font-condensed`) | `1rem` (`16px`) | `700` | inherited | `0.04em` | `uppercase` | `src/styles.css:192-211` |
| `.btn-ghost` | Oswald (`--font-condensed`) | `1rem` (`16px`) | `700` | inherited | `0.04em` | `uppercase` | `src/styles.css:213-232` |

### Typography Rules

1. Headings use Oswald (`.display-condensed` or `font-condensed`) uppercase with tight `0.88` leading and `text-wrap: balance` (`src/styles.css:81,162-168`).
2. Body text uses Inter with `-webkit-font-smoothing: antialiased` and `p { text-wrap: pretty; }` (`src/styles.css:75-76,82`).
3. Keep tracking consistent on eyebrows (`.eyebrow`, `0.14em`, weight `500`) rather than introducing ad-hoc arbitrary tracking values.

---

## Voice and Copy

All user-facing copy follows the club's editorial rules (`AGENTS.md:27-33`, `docs/design-checks.md:7-8`):

1. **Core facts (verbatim)**: Saturday, 7:00 AM. 212 Valley Brook Road, McMurray, PA 15317. Free. All paces. "No membership required."
2. **Tone**: Short, casual, concrete. Write like a runner inviting a friend to the trailhead, not a marketing agency.
3. **Punctuation**: No em dashes. Use periods, commas, or parentheses instead.
4. **Banned terms**: Never use "yinz".
5. **Truthfulness**: No invented stats, testimonials, countdowns, or sponsor strips.
6. **No repeated slogans**: Do not stack or repeat taglines across adjacent sections.

---

## Brand Marks and Photography

### Shared Brand Marks (`src/components/site/BrandMarks.tsx`)

Never redraw, trace, recolor, or flatten the bear/shield crest or wordmark (`AGENTS.md:35`, `docs/design-checks.md:6`). Always import from `src/components/site/BrandMarks.tsx`:

- `GrytBear` (`BrandMarks.tsx:8-10`): Renders `bearAsset.url` imported from `@/assets/brand/gryt-bear-layered.svg.asset.json` (`width={124} height={124}`) with `.gryt-brand-mark`. Accepts an `alt` prop defaulting to `"GRYT Run Club"` (pass `alt=""` where decorative or text beside it already names GRYT).
- `GrytWordmark` (`BrandMarks.tsx:12-14`): Renders `wordmarkUrl` imported from `@/assets/img/gryt-wordmark-layered.webp?no-inline` (`width={690} height={376}`, `decoding="async"`) with `.gryt-brand-mark`.
- `GrytBrand` (`BrandMarks.tsx:16-23`): Pairs both marks inside `role="img" aria-label="GRYT Run Club"`:
  - `size="nav"` (default): bear `h-8 w-8 sm:h-11 sm:w-11` (`32px` mobile / `44px` `640px+`), wordmark `h-auto w-16 sm:w-20` (`64px` / `80px`).
  - `size="footer"`: bear `h-16 w-16` (`64px`), wordmark `h-auto w-32` (`128px`).

### Measured Mark Sizing and Proposed Minimums (Audit Observations, Pending Owner Approval)

The following measurements come from the Phase 1 logo audit (`audit/logo_auditor.md`) and are documented as observed behavior and proposed minimums, not yet owner-approved rules:

- **Sizes in use today (CSS px)**: Crest (`GrytBear`, same SVG as `public/favicon.svg`) renders at `32px` (nav `<640px`), `44px` (nav `640px+`), `64px` (footer), `40px` (`/music-tectonics`), `96px` (graphics tiles), and `112px`/`176px` (homepage hero `390px`/`768px+`). Wordmark (`gryt-wordmark-layered.webp`, `690x376`, black fill + baby-blue offset, glyphs inset ~7% left/right) renders at `64px` wide (nav `<640px`), `80px` (nav `640px+`), and `128px` (footer).
- **Measured legibility and proposed minimums**: At `16px` to `20px`, the crest reads as silhouette only (`GRYT` and bear face are lost); `GRYT` reads from ~`24px`, and `CLUB` reads from ~`44px`. Proposed crest minimum: `24px` (`32px` preferred; `44px+` where `CLUB` must read). Proposed wordmark minimum: `64px` wide.
- **Backgrounds**: The crest holds on both paper (`#ffffff`) and ink (`#111111`) unchanged because it carries its own white keyline and baby-blue offset. The wordmark has a black fill with no white variant file; it is only placed on paper today (proposed rule: wordmark on paper only; on ink use the crest alone).
- **Lockup gap and clear space**: Observed gap in `GrytBrand` is `4px` at `32px` crest (`1/8` crest height) and `8px` at `44px`/`64px` crest. Proposed rule: lockup gap `1/8` crest height; at least `1/4` crest height clear space on all sides.

### Photography Rules

1. **Real crew photos only**: No stock photography and no AI-generated imagery (`AGENTS.md:34`).
2. **Default grayscale treatment**: `body:not(.photos-color) img.object-cover:not(.gryt-brand-mark)` and `object-contain` images render in `filter: grayscale(100%)` by default (`src/styles.css:83-84`). Brand marks carry `.gryt-brand-mark` to stay full color.
3. **Hover interaction (`.photo-hover`)**: Transitions `filter 240ms var(--ease-gryt-out)` and `transform 260ms var(--ease-gryt-out)` (`src/styles.css:128-148`). On `@media (hover: hover) and (pointer: fine)`, hover scales to `scale(1.03)` and increases contrast/brightness (`grayscale(100%) contrast(1.15) brightness(1.03)`, or `contrast(1.15) brightness(1.03)` when `body.photos-color` is active). Under `prefers-reduced-motion: reduce`, transform is disabled (`transform: none`) and filter transitions in `150ms ease`.

---

## Layout and Spacing

### Container System

The canonical page container is the `@utility wrap` helper (`src/styles.css:432-441`):

- **Max width**: `1180px`, centered with `margin-inline: auto`.
- **Responsive gutters**:
  - Mobile (`< 40rem` / `< 640px`): `width: min(1180px, 100% - 2.5rem)` (`20px` per side)
  - Tablet (`>= 40rem` / `>= 640px`): `width: min(1180px, 100% - 6rem)` (`48px` per side)
  - Desktop (`>= 64rem` / `>= 1024px`): `width: min(1180px, 100% - 12rem)` (`96px` per side)

### Chrome and Landmark Dimensions

- **Top Navigation (`SiteNav`)**: Sticky `top-0 z-50`, height `68px` (`h-[68px]`), solid white `bg-background` with `1px` bottom border `border-b border-foreground/15` (`src/components/site/Chrome.tsx:101-112`).
- **Skip Link (`.skip-link`)**: Visually hidden (`clip-path: inset(50%)`) until keyboard focus; docks at `top: 0.75rem; left: 0.75rem; z-index: 100` in `var(--paper)` (`#ffffff`) with `var(--ink)` (`#111111`) text, `2px solid var(--ink)` border, and `2px solid var(--ink)` focus outline (`src/styles.css:362-390`).
- **Homepage Mobile Scroll Padding**: On phones (`< 48rem`), `html:has(#join)` sets `scroll-padding-bottom: 6rem` (`src/styles.css:448-452`) so keyboard focus and anchor jumps are never hidden behind `StickyRsvpBar`.
- **Homepage Hero on Short Screens**: At `48rem` and wider, when the screen is under `900px` tall, `.home-hero-pad`, `.home-hero-crest` and `.home-hero-title` ease the hero padding, crest and headline down with `100svh` so the RSVP button and next-run line stay on the first screen (end of `src/styles.css`). Phones and screens `900px` or taller are unchanged.
- **Homepage Section Order**: Fixed by the owner (`AGENTS.md:38`). Do not reorder homepage sections or add countdowns, stats bars, or sponsor strips.

---

## Elevation and Depth

GRYT uses a flat editorial surface model. Depth is communicated through surface contrast (`#ffffff` paper vs `#111111` ink vs `#f1f9fd` blue tint) and `1px` or `2px` solid borders rather than drop shadows.

- **Default elevation**: `box-shadow: none`.
- **Structural borders**: `1px solid var(--border)` (`rgba(17, 17, 17, 0.12)`) for cards, inputs, and dividers; `border-foreground/15` on nav/footer chrome; `2px solid var(--ink)` or `2px solid var(--blue)` for buttons; `4px` baby-blue top rule (`border-t-4 border-blue`) on `SiteFooter`.
- **Baby-blue section texture**: Full-bleed `section.bg-blue` and `.bg-blue-texture` apply a CSS dot grid (`radial-gradient(rgb(10 10 10 / 0.1) 1px, transparent 1.4px)` at `7px 7px`) over `#89cff0`, while buttons, chips, and banners using `.bg-blue` stay flat (`src/styles.css:307-315`).

---

## Shapes and Borders

- **Border radius**: Strictly `0px` system-wide (`--radius-lg: 0px`, `--radius-md: 0px`, `--radius-sm: 0px`; `src/styles.css:34-36`).
- **Buttons, cards, inputs, and badges**: Sharp rectangular corners (`rounded-none`).
- **Focus rings**:
  - Light surfaces: `2px solid #111111`, `outline-offset: 2px` (`src/styles.css:79`).
  - Dark surfaces (`.on-dark`): `outline-color: var(--blue)` (`#89cff0`) (`src/styles.css:357`).
  - Light island inside dark surface (`.on-dark .on-light`): `outline-color: var(--ink)` (`#111111`) (`src/styles.css:359`).

---

## Motion and Easing

### Easing Tokens (`src/styles.css:63-65`)

| Token | Curve | Usage |
| :--- | :--- | :--- |
| `--ease-gryt-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Primary deceleration curve for `.photo-hover`, `.btn-primary`/`.btn-ghost` press, `.faq-item`, `.rsvp-confirm-in`/`.rsvp-check-pop`, `.reveal-init`/`.reveal-in`, and interactive transitions (`src/styles.css:129,206,227,349,402,405,419`). |
| `--ease-gryt-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | Defined in `:root` (`src/styles.css:64`) for symmetric state transitions. |
| `--ease-gryt-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)` | Defined in `:root` (`src/styles.css:65`) for drawers, rails, and `StickyRsvpBar` (`src/components/ui/sidebar.tsx:299`, `src/components/site/HomeSections.tsx:137`). |

### Motion Rules

1. **No `transition-all`**: Animate explicit properties only (`transform`, `scale`, `opacity`, `background-color`, `color`, `border-color`, `filter`) (`docs/design-checks.md:38`).
2. **Reduced motion**: Motion utilities in `src/styles.css` guard movement under `prefers-reduced-motion` (`.photo-hover` `:136-141`, `.btn-primary`/`.btn-ghost` `:233-238`, `.marquee-track`/`.member-marquee-track` `:299-304`, `.faq-item` `:342`, `.rsvp-confirm-in`/`.rsvp-check-pop` `:407-412`, `.reveal-init` `:422-427`), and programmatic smooth scrolling checks `window.matchMedia("(prefers-reduced-motion: reduce)")`.
3. **Hover gating**: Hover transitions on `.photo-hover`, `.btn-primary`, and `.btn-ghost` are gated to `@media (hover: hover) and (pointer: fine)` (`src/styles.css:130,208,229`) so touch devices do not get stuck hover states.
4. **No runtime animation libraries**: GSAP and other runtime motion dependencies are prohibited; use CSS transitions/keyframes and `IntersectionObserver` (`AGENTS.md:37`).

---

## Components

### Primary Button (`.btn-primary`)
Defined in `src/styles.css:192-211, 233-238`. One canonical recipe for primary actions (`docs/design-checks.md:18`):
- **Surface**: `background: var(--blue)` (`#89cff0`), `border: 2px solid var(--blue)`.
- **Label**: `color: var(--ink)` (`#111111`), Oswald `700`, `1rem`, `uppercase`, `letter-spacing: 0.04em`.
- **Padding**: `1rem 1.75rem`, `border-radius: 0px`.
- **Hover** (`@media (hover: hover) and (pointer: fine)`): `background: var(--ink)` (`#111111`), `border-color: var(--ink)`, `color: #ffffff`.
- **Active**: `transform: translateY(1px)` (disabled under `prefers-reduced-motion: reduce`).

### Ghost / Secondary Button (`.btn-ghost`)
Defined in `src/styles.css:213-238`:
- **Surface**: `background: transparent`, `border: 2px solid var(--ink)` (`#111111`).
- **Label**: `color: var(--ink)`, Oswald `700`, `1rem`, `uppercase`, `letter-spacing: 0.04em`.
- **Padding**: `1rem 1.75rem`, `border-radius: 0px`.
- **Hover** (`@media (hover: hover) and (pointer: fine)`): `background: var(--blue)` (`#89cff0`), `border-color: var(--blue)`, `color: var(--ink)`.
- **Active**: `transform: translateY(1px)` (disabled under `prefers-reduced-motion: reduce`).

### Site Navigation (`SiteNav`)
Defined in `src/components/site/Chrome.tsx:101-187`:
- Sticky `68px` (`h-[68px]`) `z-50` white bar (`bg-background border-b border-foreground/15`) using `wrap`, with `GrytBrand` on the left, desktop navigation links (`hidden xl:flex items-center gap-7`, expanding at `1280px`) in the center, and a primary RSVP CTA on the right.
- Below `xl` (`1280px`), links collapse into `#site-mobile-nav`, an overlay (`absolute inset-x-0 top-full xl:hidden max-h-[calc(100dvh-69px)] overflow-y-auto`) capped to the viewport height, closing on Escape, focus leaving the nav, or resize to `xl`.

### Site Footer (`SiteFooter`)
Defined in `src/components/site/Chrome.tsx:288-382`:
- Top `4px` baby-blue border (`border-t-4 border-blue`), white `bg-background` surface, `GrytBrand size="footer"`, `MissionStamp`, `.btn-primary` RSVP button, and responsive grid (`grid-cols-2 lg:grid-cols-[minmax(13rem,1.3fr)_repeat(4,minmax(0,1fr))]`) with four link columns (`Follow`, `The run`, `GRYT`, `Policies`).

### Sticky Mobile RSVP Bar (`StickyRsvpBar`)
Defined in `src/components/site/HomeSections.tsx:119-147`:
- Fixed `bg-ink on-dark` bottom bar on phones (`md:hidden`) that reveals after scrolling past the hero and hides while `#join` is in view (`translate-y-0` vs `translate-y-full`, `inert={!show}`, `ease-[var(--ease-gryt-drawer)]`, `motion-reduce:transition-none`). Paired with `scroll-padding-bottom: 6rem` on `html:has(#join)` below `48rem` (`src/styles.css:448-452`).

### FAQ Accordion (`.faq-item`)
Defined in `src/styles.css:341-354`:
- Uses native HTML `<details>` / `<summary>` elements with `@supports (interpolate-size: allow-keywords)` and `::details-content` transitions (`200ms var(--ease-gryt-out)`), gated by `@media (prefers-reduced-motion: no-preference)`.

### Scroll Reveal (`Reveal` / `.reveal-init` / `.reveal-in`)
Defined in `src/styles.css:416-427` and `src/components/site/HomeSections.tsx:7-45`:
- Elements start at `opacity: 0; translate: 0 10px` when `.reveal-init` is applied after hydration and transition to `opacity: 1; translate: 0 0` over `280ms var(--ease-gryt-out)` when `.reveal-in` is added. Under `prefers-reduced-motion: reduce`, `translate` is `none` and opacity transitions in `150ms ease`.

---

## Do's and Don'ts

### Do
- Use `#89cff0` (`bg-blue`) for button fills with `#111111` ink text, structural rules, and `.on-dark` focus rings.
- Import `GrytBear`, `GrytWordmark`, and `GrytBrand` from `src/components/site/BrandMarks.tsx` for every logo placement.
- Add `.on-dark` to every `bg-ink` (`#111111`) section so keyboard focus remains visible.
- Use `.btn-primary` and `.btn-ghost` for primary and secondary actions so button styling stays consistent across routes.
- Use `@utility wrap` (`1180px` max width) for main content columns.
- Keep all corners at `0px` (`rounded-none`) and rely on borders and surface contrast instead of drop shadows.

### Don't
- Never put `#89cff0` baby-blue text at small sizes on a white `#ffffff` background.
- Never redraw, recolor, trace, or flatten the bear crest or wordmark.
- Never use `transition-all`.
- Never use em dashes, the word "yinz", stock photos, AI imagery, or invented numbers/testimonials.
- Never use `--gold` (`#e5af36`) outside the Pittsburgh GRYT Hat product page.
- Never change RSVP, waiver, check-in, payment, analytics, database, legal text, or public URL behavior during design work.

---

## Responsive Behavior

- **Mobile (`390px` / `< 640px`)**: Single-column stacking, `20px` side gutters (`100% - 2.5rem`), viewport-capped overlay nav menu (`#site-mobile-nav`, `< 1280px`), `StickyRsvpBar` pinned to the bottom (`md:hidden`), and `scroll-padding-bottom: 6rem` on the homepage (`< 48rem`).
- **Tablet and Small Desktop (`768px` to `1024px`)**: `48px` (`>= 640px`) to `96px` (`>= 1024px`) side gutters, multi-column card grids expand (`sm:`, `md:`, `lg:`), and the overlay nav drawer stays active until `xl` (`1280px`) so nav links never collide with the brand lockup.
- **Wide Desktop (`>= 1280px` / `xl`)**: `96px` side gutters capped at `1180px` max width via `wrap`. Inline desktop navigation bar (`xl:flex`) replaces the overlay drawer.

---

## Historical Notes and Competing Tokens

### Surface and Layout Updates from Earlier `main`
- **Flat `.bg-blue` surfaces**: Earlier `main` applied `texture-blue.webp` to every `.bg-blue` element. This tree keeps `.bg-blue` flat on buttons, chips, and banners, applying a CSS `radial-gradient` dot grid (`7px 7px`) only to `section.bg-blue` and `.bg-blue-texture` (`src/styles.css:307-315`).
- **Added tokens and chrome**: This tree adds `--gold` (`#e5af36`) for `/shop/pittsburgh-cap`, `@utility wrap` (`1180px` container), and consolidated shared navigation/footer chrome in `src/components/site/Chrome.tsx`.

### Baby Blue Values (`#89CFF0` vs `#84C3E6` vs `#8ecfee`)
- **`#89cff0` / `#89CFF0`**: Used throughout this repository (`src/styles.css:42`, `public/favicon.svg:114`, `src/components/site/MontourMapCanvas.tsx`, `src/routes/resources_.runs.tsx`, `src/lib/recap-render.ts`, `src/lib/email-templates/saturday-run-day.tsx`, `docs/partners-handoff.md:34`).
- **`#84C3E6`**: Mentioned in external brand notes, but has zero occurrences in this repository or its git history.
- **`#8ecfee`**: One stray fallback hex in `src/components/site/MilestoneGraphic.ts:26` (`readCssVar("--blue", "#8ecfee")`).

---

## Iteration Guide

When adding or updating a page or component on grytrunclub.com:

1. Start with paper (`#ffffff`) and ink (`#111111`); introduce `#89cff0` only for primary CTAs, structural rules, or large display accents on dark ink.
2. Wrap page sections in `wrap` and keep section vertical rhythm consistent.
3. Use `.btn-primary` and `.btn-ghost` directly rather than writing new inline `bg-blue` button class strings.
4. Use `Oswald` (`font-condensed`) for headings and `Inter` (`font-body`) for body/UI; do not add new usages of `Space Grotesk` (`font-display`).
5. Pair every `bg-ink` container with `.on-dark` and verify keyboard focus visibility at `390px`, `768px`, and `1440px`.

---

## Known Gaps

1. **Duplicate primary button recipes**: Secondary routes still hand-roll inline `bg-blue` buttons instead of `.btn-primary`.
2. **Undefined shadcn UI tokens**: `src/components/ui/button.tsx:13-17` and `src/routes/__root.tsx:78` reference `destructive`, `input`, `accent`, and `secondary` tokens not defined in `src/styles.css`.
3. **One-off hardcoded hexes**: A few legacy hex values (`#f4f1ea`, `#d8d4cb`, `#13313f`, `#b23a2e`, `#8ecfee`) exist outside `src/styles.css`.
4. **Legacy `Space Grotesk` (`--font-display`)**: Still loaded and used on secondary routes (`/resources`, `/resources/manifesto`, `/register`, `/checkout/return`, `SupportBlock.tsx`, `RunnerLibrary.tsx`, `MilestoneGraphic.ts`, `recap-render.ts`).
5. **Container and utility cleanup**: Secondary routes mix ad-hoc `max-w-*` widths alongside `wrap`, and several legacy CSS utilities (`bone-panel`, `grit-panel`, `diag-stripes`, `stamp-rule`, `slash-lg`) are unused.

---

## Source Traceability Appendix

Every token and rule in this document maps to the exact file and line below:

| Token / Rule | File and Line |
| :--- | :--- |
| Tailwind v4 `@theme inline` color and font mappings | `src/styles.css:8-37` |
| `--ink` (`#111111`), `--paper` (`#ffffff`), `--blue` (`#89cff0`), `--gold` (`#e5af36`), `--vintage` (`#ffffff`) | `src/styles.css:39-45` |
| Neutral scale (`--n-100`, `--n-200`, `--n-300`, `--n-500`) | `src/styles.css:17-20,46-49` |
| Semantic aliases (`--background`, `--foreground`, `--blue-tint`, `--card`, `--muted`, `--muted-foreground`, `--primary`, `--border`, `--ring`) | `src/styles.css:51-61` |
| Easing tokens (`--ease-gryt-out`, `--ease-gryt-in-out`, `--ease-gryt-drawer`) | `src/styles.css:63-65` |
| Zero-radius tokens (`--radius-lg/md/sm: 0px`) | `src/styles.css:34-36` |
| Base typography, default `:focus-visible`, grayscale photo rule | `src/styles.css:70-85` |
| `.photo-hover` utility and reduced-motion guard | `src/styles.css:128-148` |
| Type classes (`.eyebrow`, `.display-condensed`, `.display`, `.wordmark`) | `src/styles.css:151-190` |
| Button recipes (`.btn-primary`, `.btn-ghost`) with pointer-gated hover | `src/styles.css:192-238` |
| Marquee keyframes and reduced-motion guard | `src/styles.css:285-304` |
| Baby-blue section dot grid (`section.bg-blue, .bg-blue-texture`) | `src/styles.css:307-315` |
| Native `<details>` FAQ transitions (`.faq-item`) | `src/styles.css:341-354` |
| Focus ring overrides (`.on-dark`, `.on-dark .on-light`) | `src/styles.css:357-359` |
| Skip link (`.skip-link`) | `src/styles.css:362-390` |
| RSVP confirmation and scroll reveal keyframes (`.rsvp-confirm-in`, `.reveal-init`, `.reveal-in`) | `src/styles.css:393-427` |
| Container utility (`@utility wrap`) | `src/styles.css:432-441` |
| Homepage mobile `scroll-padding-bottom` for `StickyRsvpBar` | `src/styles.css:448-452` |
| Self-hosted variable WOFF2 `@font-face` declarations | `public/fonts.css:12-64` |
| Metric-matched fallback `@font-face` declarations | `src/fonts.css:12-62` |
| Shared brand marks (`GrytBear`, `GrytWordmark`, `GrytBrand`) | `src/components/site/BrandMarks.tsx:1-23` |
| Shared site nav and footer (`SiteNav`, `SiteFooter`) | `src/components/site/Chrome.tsx:101-187,288-382` |
| Scroll reveal and sticky mobile RSVP bar (`Reveal`, `StickyRsvpBar`) | `src/components/site/HomeSections.tsx:7-45,119-147` |
| House copy, photo, brand mark, and dependency rules | `AGENTS.md:27-38` |
| Design check rules (contrast, one button recipe, no `transition-all`) | `docs/design-checks.md:6-42` |
