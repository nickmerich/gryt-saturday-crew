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

The visual system is a stark, editorial black-and-white publication accented by baby blue (`#89cff0`). Every corner is sharp (`0px` radius), depth comes from crisp hairline borders and full-bleed dark ink (`#111111`) bands rather than drop shadows, and real crew photography defaults to grayscale unless a page explicitly opts into color.

This document records the real design tokens, component recipes, and rules extracted directly from this repository (`src/styles.css`, `public/fonts.css`, `src/fonts.css`, `src/components/site/`, `AGENTS.md`, and `docs/design-checks.md`). Every value maps to a file and line in the Source Traceability Appendix.

---

## Colors

### Core Palette

| Token | CSS Variable | Tailwind Utility | Hex / Value | Role and Usage Rules | Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Ink | `--ink`, `--foreground`, `--card-foreground`, `--primary-foreground`, `--ring` | `text-ink`, `bg-ink`, `text-foreground`, `bg-foreground` | `#111111` | Primary text on light surfaces, full-bleed dark bands (hero, footer banner, cap drop), primary button text, default focus ring. | `src/styles.css:9,11,13,18,22,40,46,48,50,53,58` |
| Paper | `--paper`, `--background`, `--card`, `--vintage` | `bg-paper`, `bg-background`, `text-background` | `#ffffff` | Default page canvas, card background, inverse text on `#111111` dark bands. Note: `--vintage` is aliased to `#ffffff` (`src/styles.css:45`). | `src/styles.css:10,12,17,21,41,45,47,49` |
| Baby Blue | `--blue`, `--primary` | `bg-blue`, `text-blue`, `border-blue`, `bg-primary` | `#89cff0` | Primary CTA fills, rules, section accents, highlights, and focus rings on dark bands. Never use for small text on white (1.71:1 fails WCAG AA). | `src/styles.css:15,19,42,52`; `docs/design-checks.md:16` |
| Blue Tint | `--blue-tint`, `--muted` | `bg-blue-tint`, `bg-muted` | `#f1f9fd` | Subtle tinted surface for callouts, muted panels, and selected option fills. | `src/styles.css:16,20,44,54` |
| Gold (Product Accent) | `--gold` | `text-gold`, `bg-gold`, `border-gold` | `#e5af36` | Scoped strictly to the Pittsburgh GRYT Hat product page (`/shop/pittsburgh-cap`). Not a general site accent. | `src/styles.css:14,43` |

### Neutrals and Borders

| Token | CSS Variable | Hex / Value | Role | Source |
| :--- | :--- | :--- | :--- | :--- |
| Muted Foreground | `--muted-foreground` | `#4a4a4a` | Secondary body copy, captions, helper text on `#ffffff` (passes WCAG AA). | `src/styles.css:23,55` |
| Neutral 500 | `--n-500` | `#6b6b6b` | Subtle metadata and muted labels. | `src/styles.css:27,60` |
| Neutral 300 | `--n-300` | `#c0c0c0` | Light neutral divider/rule. | `src/styles.css:26,59` |
| Neutral 200 | `--n-200` | `#e0e0e0` | Subtle neutral border. | `src/styles.css:25,58` |
| Neutral 100 | `--n-100` | `#f5f5f5` | Light gray surface tint. | `src/styles.css:24,57` |
| Hairline Border | `--border` | `rgba(17, 17, 17, 0.12)` | Default 1px structural border across cards, inputs, dividers, and nav. | `src/styles.css:28,61` |

### Contrast and Surface Rules

1. **Baby blue contrast**: `#89cff0` on `#ffffff` has a contrast ratio of 1.71:1. Use baby blue only for filled surfaces with `#111111` ink text (11:1), large display accents on `#111111` dark ink, structural rules/borders, and `.on-dark` focus rings (`docs/design-checks.md:16`).
2. **Dark ink bands**: Any section or container using `bg-ink` (`#111111`) must include the `.on-dark` class so keyboard focus rings switch from `#111111` to `var(--blue)` (`#89cff0`). Nested light surfaces inside dark bands must apply `.on-light` to restore `#111111` focus rings (`src/styles.css:347-349`).
3. **Semantic status colors**: No error, warning, or success tokens are defined in `src/styles.css`. Routes use high-contrast Tailwind light-surface utilities (`text-red-700`, `bg-green-100 text-green-900`, etc.) or `#b23a2e` on light paper.

---

## Typography

### Font Families

All fonts are self-hosted as variable WOFF2 files in `public/fonts/` and loaded via `public/fonts.css` with metric-matched fallback `@font-face` declarations in `src/fonts.css` to minimize layout shift.

| Role | CSS Variable | Stack | Self-Hosted Weights | Status | Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Headings / Display Condensed | `--font-condensed` (alias `--font-display-condensed`) | `"Oswald", "Oswald Fallback", "Barlow Condensed", system-ui, sans-serif` | `500` to `700` (`oswald-latin-var.woff2`) | Approved primary heading face | `src/styles.css:30,32`; `public/fonts.css:31-47`; `src/fonts.css:12-27` |
| Body / UI | `--font-body` | `"Inter", "Inter Fallback", system-ui, sans-serif` | `300` to `600` (`inter-latin-var.woff2`) | Approved body and UI face | `src/styles.css:31`; `public/fonts.css:50-66`; `src/fonts.css:30-45` |
| Display (Legacy) | `--font-display` | `"Space Grotesk", "Space Grotesk Fallback", system-ui, sans-serif` | `400` to `700` (`space-grotesk-latin-var.woff2`) | Legacy face still present on secondary routes (see Known Gaps) | `src/styles.css:29`; `public/fonts.css:12-28`; `src/fonts.css:48-62` |

### Type Scale and Hierarchy

The codebase uses a fluid `clamp()` display scale in `@layer components` (`src/styles.css:151-190`) alongside Tailwind utility sizes on body copy:

| Style / Class | Font | Size | Weight | Line Height | Letter Spacing | Transform | Source |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Hero H1 (`.h-hero`) | Oswald (`--font-condensed`) | `clamp(3.25rem, 11vw, 7.5rem)` | `700` | `0.88` | `-0.02em` | `uppercase` | `src/styles.css:151-158` |
| Section H2 (`.h-section`) | Oswald (`--font-condensed`) | `clamp(2rem, 5.5vw, 3.75rem)` | `700` | `0.94` | `-0.015em` | `uppercase` | `src/styles.css:160-167` |
| Statement (`.h-statement`) | Oswald (`--font-condensed`) | `clamp(1.75rem, 4.2vw, 3rem)` | `700` | `1.04` | `-0.015em` | `uppercase` | `src/styles.css:169-176` |
| Eyebrow (`.eyebrow`) | Inter (`--font-body`) | `0.75rem` (`12px`) | `600` | default | `0.18em` | `uppercase` | `src/styles.css:178-184` |
| Body Default | Inter (`--font-body`) | `1rem` (`16px`) | `400` | `1.5` | `0` | none | `src/styles.css:72-76` |
| Button Primary (`.btn-primary`) | Oswald (`--font-condensed`) | `1rem` (`16px`) | `700` | `1` | `0.04em` | `uppercase` | `src/styles.css:192-206` |
| Button Ghost (`.btn-ghost`) | Oswald (`--font-condensed`) | `0.95rem` (`15.2px`) | `700` | `1` | `0.04em` | `uppercase` | `src/styles.css:218-234` |

### Typography Rules

1. Headings use Oswald uppercase with tight leading (`0.88` to `1.04`) and slightly negative tracking (`-0.015em` to `-0.02em`).
2. Body text uses Inter with `text-rendering: optimizeLegibility` and `-webkit-font-smoothing: antialiased` (`src/styles.css:73-75`).
3. Keep tracking consistent on eyebrows (`0.18em`) rather than introducing ad-hoc arbitrary tracking values.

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

- `GrytBear`: Renders `/assets/img/gryt-bear-layered.svg` (`width={124} height={124}`) with `.gryt-brand-mark` (`src/components/site/BrandMarks.tsx:3-10`).
- `GrytWordmark`: Renders `/assets/img/gryt-wordmark-layered.webp` (`width={690} height={376}`) with `.gryt-brand-mark` (`src/components/site/BrandMarks.tsx:12-19`).
- `GrytBrand`: Pairs `GrytBear` + `GrytWordmark` in `size="nav"` (`h-9` bear, `h-7` wordmark) or `size="footer"` (`h-11` bear, `h-8` wordmark) (`src/components/site/BrandMarks.tsx:21-23`).

### Photography Rules

1. **Real crew photos only**: No stock photography and no AI-generated imagery (`AGENTS.md:34`).
2. **Default grayscale treatment**: `body:not(.photos-color) img.object-cover:not(.gryt-brand-mark)` and `object-contain` images render in `filter: grayscale(100%)` by default (`src/styles.css:83-84`). Brand marks carry `.gryt-brand-mark` to stay full color.
3. **Hover interaction**: `.photo-hover` zooms `scale(1.035)` over `600ms var(--ease-gryt-out)` and transitions grayscale off on hover (`src/styles.css:130-142`), disabled under `prefers-reduced-motion: reduce`.

---

## Layout and Spacing

### Container System

The canonical page container is the `@utility wrap` helper (`src/styles.css:422-431`):

- **Max width**: `1180px`, centered with `margin-inline: auto`.
- **Responsive gutters**:
  - Mobile (`< 40rem` / `< 640px`): `width: min(1180px, 100% - 2.5rem)` (`20px` per side)
  - Tablet (`>= 40rem` / `>= 640px`): `width: min(1180px, 100% - 6rem)` (`48px` per side)
  - Desktop (`>= 64rem` / `>= 1024px`): `width: min(1180px, 100% - 12rem)` (`96px` per side)

### Chrome and Landmark Dimensions

- **Top Navigation (`SiteNav`)**: Sticky `top-0 z-40`, height `68px` (`h-[68px]`), white background (`bg-paper/95 backdrop-blur-sm`) with `1px` bottom border (`border-b border-border`) (`src/components/site/Chrome.tsx:76-82`).
- **Skip Link (`.skip-link`)**: Off-screen until keyboard focus; docks at `top: 12px; left: 12px; z-index: 100` in `#111111` ink with `#ffffff` text and `2px` `#89cff0` outline (`src/styles.css:352-380`).
- **Homepage Section Order**: Fixed by the owner (`AGENTS.md:38`). Do not reorder homepage sections or add countdowns, stats bars, or sponsor strips.

---

## Elevation and Depth

GRYT uses a flat editorial surface model. Depth is communicated through surface contrast (`#ffffff` paper vs `#111111` ink vs `#f1f9fd` blue tint) and `1px` or `2px` solid borders rather than drop shadows.

- **Default elevation**: `box-shadow: none`.
- **Structural borders**: `1px solid var(--border)` (`rgba(17, 17, 17, 0.12)`) for cards, inputs, nav bar, and horizontal rules; `2px solid var(--ink)` or `2px solid var(--blue)` for buttons and emphasis frames.
- **Baby-blue section texture**: Full-bleed `section.bg-blue` and `.bg-blue-texture` apply a subtle CSS dot grid (`radial-gradient(rgb(10 10 10 / 0.1) 1px, transparent 1.4px)` at `7px 7px`) over `#89cff0`, while buttons, chips, and banners using `.bg-blue` stay flat (`src/styles.css:301-305`).

---

## Shapes and Borders

- **Border radius**: Strictly `0px` system-wide (`--radius-lg: 0px`, `--radius-md: 0px`, `--radius-sm: 0px`; `src/styles.css:34-36`).
- **Buttons, cards, inputs, and badges**: Sharp rectangular corners (`rounded-none`).
- **Focus rings**:
  - Light surfaces: `2px solid #111111`, `outline-offset: 2px` (`src/styles.css:79`).
  - Dark surfaces (`.on-dark`): `outline-color: var(--blue)` (`#89cff0`) (`src/styles.css:347`).
  - Light island inside dark surface (`.on-dark .on-light`): `outline-color: var(--ink)` (`#111111`) (`src/styles.css:348`).

---

## Motion and Easing

### Easing Tokens (`src/styles.css:63-65`)

| Token | Curve | Usage |
| :--- | :--- | :--- |
| `--ease-gryt-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Primary deceleration curve for scroll reveals (`.reveal-init`/`.reveal-in`), photo hover zoom (`.photo-hover`), RSVP confirmation entrance (`.rsvp-confirm-in`), FAQ disclosure transitions, and interactive control transitions (`src/styles.css:133,337,385,409`). |
| `--ease-gryt-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | Defined in `:root` (`src/styles.css:64`) for symmetric state transitions. |
| `--ease-gryt-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)` | Defined in `:root` (`src/styles.css:65`) for drawers and rails (`src/components/ui/sidebar.tsx:299`). |

### Motion Rules

1. **No `transition-all`**: Animate explicit properties only (`transform`, `opacity`, `background-color`, `color`, `border-color`, `filter`) (`docs/design-checks.md:38`).
2. **Reduced motion**: Every transition, keyframe animation, and programmatic scroll respects `prefers-reduced-motion: reduce` (`src/styles.css:139-142,341-344,398-402,414-417`).
3. **No runtime animation libraries**: GSAP and other runtime motion dependencies are prohibited; use CSS transitions/keyframes and `IntersectionObserver` (`AGENTS.md:37`).

---

## Components

### Primary Button (`.btn-primary`)
Defined in `src/styles.css:192-216`. One canonical recipe for primary actions (`docs/design-checks.md:18`):
- **Surface**: `background: var(--blue)` (`#89cff0`), `border: 2px solid var(--blue)`.
- **Label**: `color: var(--ink)` (`#111111`), Oswald `700`, `1rem`, `uppercase`, `letter-spacing: 0.04em`.
- **Padding**: `1rem 1.75rem`, `border-radius: 0px`.
- **Hover**: `background: var(--ink)` (`#111111`), `border-color: var(--ink)`, `color: #ffffff`.
- **Active**: `transform: translateY(1px)`.

### Ghost / Secondary Button (`.btn-ghost`)
Defined in `src/styles.css:218-234`:
- **Surface**: `background: transparent`, `border: 2px solid var(--ink)` (`#111111`).
- **Label**: `color: var(--ink)`, Oswald `700`, `0.95rem`, `uppercase`, `letter-spacing: 0.04em`.
- **Padding**: `0.85rem 1.5rem`, `border-radius: 0px`.
- **Hover**: `background: var(--blue)` (`#89cff0`), `border-color: var(--blue)`, `color: var(--ink)`.
- **Active**: `transform: translateY(1px)`.

### Site Navigation (`SiteNav`)
Defined in `src/components/site/Chrome.tsx:76-184`:
- Sticky `68px` white bar with `GrytBrand size="nav"` on the left, desktop navigation links in the center, and a primary RSVP CTA on the right.
- Mobile (`< lg`) collapses links into a full-width drawer with Escape-to-close and `aria-expanded` state.

### Site Footer (`SiteFooter`)
Defined in `src/components/site/Chrome.tsx:222-354`:
- Top `2px` baby-blue border (`border-t-2 border-blue`), white paper surface, `GrytBrand size="footer"`, club tagline, `.btn-primary` RSVP button, and 4-column link grid (Follow, The run, GRYT, Policies).

### Sticky Mobile RSVP Bar (`StickyRsvpBar`)
Defined in `src/components/site/HomeSections.tsx:125-156`:
- Fixed bottom bar on mobile screens (`md:hidden`) that reveals after scrolling past the hero (`translate-y-0` vs `translate-y-full`), keeping the Saturday RSVP action reachable without obstructing desktop layouts.

### FAQ Accordion (`.faq-item`)
Defined in `src/styles.css:331-344`:
- Uses native HTML `<details>` / `<summary>` elements with custom `::details-content` transitions (`var(--ease-gryt-out)`), avoiding JavaScript accordion state.

### Scroll Reveal (`Reveal` / `.reveal-init` / `.reveal-in`)
Defined in `src/styles.css:406-417` and `src/components/site/HomeSections.tsx:10-49`:
- Elements start at `opacity: 0; transform: translateY(18px)` when `.reveal-init` is applied via `IntersectionObserver` and transition to `opacity: 1; transform: translateY(0)` over `550ms var(--ease-gryt-out)`.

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

- **Mobile (`390px` / `< 640px`)**: Single-column stacking, `20px` side gutters (`100% - 2.5rem`), collapsible mobile nav drawer, and `StickyRsvpBar` pinned to the bottom of the viewport.
- **Tablet (`768px` / `>= 640px`)**: `48px` side gutters (`100% - 6rem`), multi-column card grids begin expanding (`sm:` and `md:` breakpoints).
- **Desktop (`1024px` to `1440px` / `>= 1024px`)**: `96px` side gutters (`100% - 12rem`) capped at `1180px` max width via `wrap`. Desktop inline navigation bar replaces the mobile drawer.

---

## Historical Notes and Competing Tokens

### Surface and Layout Updates from Earlier `main`
- **Flat `.bg-blue` surfaces**: Earlier `main` applied `texture-blue.webp` to every `.bg-blue` element. This tree keeps `.bg-blue` flat on buttons, chips, and banners, applying a CSS `radial-gradient` dot grid (`7px 7px`) only to `section.bg-blue` and `.bg-blue-texture` (`src/styles.css:301-305`).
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
| `--ink` (`#111111`), `--paper` (`#ffffff`), `--blue` (`#89cff0`), `--gold` (`#e5af36`), `--blue-tint` (`#f1f9fd`), `--vintage` (`#ffffff`) | `src/styles.css:39-45` |
| Semantic aliases (`--background`, `--foreground`, `--card`, `--primary`, `--muted`, `--muted-foreground`, `--border`, `--ring`) | `src/styles.css:46-61` |
| Neutral scale (`--n-100`, `--n-200`, `--n-300`, `--n-500`) | `src/styles.css:24-27,57-60` |
| Easing tokens (`--ease-gryt-out`, `--ease-gryt-in-out`, `--ease-gryt-drawer`) | `src/styles.css:63-65` |
| Zero-radius tokens (`--radius-lg/md/sm: 0px`) | `src/styles.css:34-36` |
| Base typography, default `:focus-visible`, grayscale photo rule | `src/styles.css:70-85` |
| `.photo-hover` utility and reduced-motion guard | `src/styles.css:130-142` |
| Type classes (`.h-hero`, `.h-section`, `.h-statement`, `.eyebrow`) | `src/styles.css:151-190` |
| Button recipes (`.btn-primary`, `.btn-ghost`) | `src/styles.css:192-234` |
| Baby-blue section dot grid (`section.bg-blue, .bg-blue-texture`) | `src/styles.css:301-305` |
| Native `<details>` FAQ transitions (`.faq-item`) | `src/styles.css:331-344` |
| Focus ring overrides (`.on-dark`, `.on-dark .on-light`) | `src/styles.css:347-349` |
| Skip link (`.skip-link`) | `src/styles.css:352-380` |
| RSVP confirmation and scroll reveal keyframes (`.rsvp-confirm-in`, `.reveal-init`, `.reveal-in`) | `src/styles.css:383-417` |
| Container utility (`@utility wrap`) | `src/styles.css:422-431` |
| Self-hosted variable WOFF2 `@font-face` declarations | `public/fonts.css:12-66` |
| Metric-matched fallback `@font-face` declarations | `src/fonts.css:12-62` |
| Shared brand marks (`GrytBear`, `GrytWordmark`, `GrytBrand`) | `src/components/site/BrandMarks.tsx:3-23` |
| Shared site nav and footer (`SiteNav`, `SiteFooter`) | `src/components/site/Chrome.tsx:76-354` |
| Scroll reveal and sticky mobile RSVP bar (`Reveal`, `StickyRsvpBar`) | `src/components/site/HomeSections.tsx:10-49,125-156` |
| House copy, photo, brand mark, and dependency rules | `AGENTS.md:27-38` |
| Design check rules (contrast, one button recipe, no `transition-all`) | `docs/design-checks.md:6-42` |
