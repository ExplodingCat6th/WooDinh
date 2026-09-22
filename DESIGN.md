---
version: alpha
name: Heartwood
description: Four-page site for WooDinh Craftsmen — John Dinh's bespoke timber joinery and furniture practice in Bellingen, NSW — built to be read closely by a prospective client and maintained by John himself.

colors:
  primary: "#A24E30"
  secondary: "#6B5F4F"
  tertiary: "#45695E"
  neutral: "#F4EFE6"
  surface: "#FBF8F2"
  subtle: "#EAD3C4"
  on-surface: "#2A2318"
  border: "#DCD3C2"
  error: "#8B3A2E"

typography:
  display:
    fontFamily: Fraunces
    fontSize: 72px
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Fraunces
    fontSize: 40px
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Fraunces
    fontSize: 30px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Fraunces
    fontSize: 22px
    fontWeight: 500
    lineHeight: 1.3
  body-lg:
    fontFamily: Fraunces
    fontSize: 19px
    fontWeight: 400
    lineHeight: 1.7
  body-md:
    fontFamily: Fraunces
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.65
  body-sm:
    fontFamily: Public Sans
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.55
  caption:
    fontFamily: Public Sans
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
  label-caps:
    fontFamily: Public Sans
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.1em

rounded:
  none: 0px
  sm: 2px
  md: 4px
  full: 9999px

spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 32px
  xl: 64px
  margin: 128px

components:
  page:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
  nav-bar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-caps}"
    padding: "{spacing.sm}"
  nav-link:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.secondary}"
    typography: "{typography.label-caps}"
  nav-link-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    typography: "{typography.label-caps}"
  nav-toggle:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-caps}"
  divider:
    backgroundColor: "{colors.border}"
    height: 1px
  display-heading:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.display}"
  section-heading:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.headline-lg}"
  hero-statement:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-lg}"
    padding: "{spacing.xl}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
  button-primary-hover:
    backgroundColor: "#7A3B24"
    textColor: "{colors.surface}"
  button-secondary:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.primary}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
  link:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    typography: "{typography.body-md}"
  link-hover:
    backgroundColor: "{colors.surface}"
    textColor: "#7A3B24"
  card:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.sm}"
    padding: "{spacing.lg}"
  project-title:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.headline-sm}"
  project-title-hover:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
  era-heading:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.headline-md}"
  chip-species:
    backgroundColor: "{colors.subtle}"
    textColor: "#6B311D"
    typography: "{typography.label-caps}"
    rounded: "{rounded.full}"
    padding: "{spacing.xs}"
  badge-available:
    backgroundColor: "{colors.tertiary}"
    textColor: "{colors.surface}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.full}"
    padding: "{spacing.xs}"
  filter-chip:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.secondary}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.full}"
    padding: "{spacing.xs}"
  filter-chip-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.full}"
    padding: "{spacing.xs}"
  timeline-label:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.secondary}"
    typography: "{typography.label-caps}"
  text-meta:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.secondary}"
    typography: "{typography.caption}"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm}"
  input-error:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.error}"
    typography: "{typography.body-sm}"
  form-panel:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-sm}"
    padding: "{spacing.xl}"
  step-marker:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    typography: "{typography.label-caps}"
  form-success:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
  footer:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.secondary}"
    typography: "{typography.body-sm}"
    padding: "{spacing.xl}"
---

# Heartwood

## Overview

WooDinh Craftsmen is John Dinh's bespoke timber joinery and furniture practice, run out of a workshop in Bellingen, NSW. The site is four pages — Home, About, Past Works, Contact — seen by a prospective client comparing makers before committing a hardwood budget to a piece that will sit in their home for decades, and occasionally by a craft-world visitor reading joint lines closely. Nobody here is scanning for the fastest exit; the site is read, not skimmed, and the photography is doing more of the argument than the copy is.

This file is a synthesis of three earlier wireframe directions, kept deliberately rather than blended into mush: the **palette, type pairing, and prose-first layout discipline are Heartwood's own** (Warm Analog — off-white paper stock, muted earth tones, a 68-character reading measure, nothing pure and nothing harsh); the **navigation structure and header treatment are inherited from the Structural Brutalist wireframe** (Home / About / Past Works / Contact, a text-only "MENU" toggle with no icon, a flush wordmark with an accent-colored mark); and the **project-title hover state and year-range era heading for Past Works borrow from the Luxury Minimal wireframe's plain-text, caption-driven portfolio list**. What did *not* survive the merge, on purpose: Structural Brutalist's zero-radius-everywhere and mitered tile corners (too hard-edged for a site whose whole pitch is warmth and patience), and Luxury Minimal's one-button-only rule (a real four-page site with filtering and a full enquiry form needs a slightly larger interactive vocabulary than a single-photograph gallery does — though still a small one: two button tiers, not three).

The first-second feeling this system is built for is **unhurried competence** — a site that behaves like the workshop it describes. What it gives up, deliberately: density, urgency, and any "book now" pressure. For a maker whose entire pitch is weeks of hand-cut joinery per piece, a site that rushes the visitor undercuts the pitch before the first project photo loads.

There is no pure white and no pure black anywhere in this system.

## Colors

Every color is sampled from the workshop itself — the timber, the finish, the hardware, the dust — not from a palette generator. That constraint, more than any preference, is what set the values.

- **Primary (#A24E30):** *Quartersawn jarrah heartwood.* The deep red-brown of jarrah cut through its densest, strongest wood. Carries every piece of interaction on the site — buttons, links, the active nav item, the active filter chip, a project title on hover. It is text-safe at 5.4:1 on Surface, which is why it never needs a separate lighter variant for text use.
- **Secondary (#6B5F4F):** *Raw, sun-dried sawdust.* A warm grey-brown reserved for metadata and rest-state navigation — dates, timeline labels, footer copy, inactive filter chips, nav links that aren't the current page. Recessive without disappearing (5.4:1 on Neutral).
- **Tertiary (#45695E):** *Verdigris on brass hardware.* The blue-green patina that forms on brass drawer pulls after years of handling. This is the only cool, only green-leaning color in the system, and it has exactly one job: the "currently accepting commissions" availability badge, if the Contact page carries one. Nothing else may use it — its legibility as a signal depends on that scarcity, and that includes never reaching for it as a generic "success" color for the sent-enquiry confirmation, which stays in plain body text instead.
- **Neutral (#F4EFE6) and Surface (#FBF8F2):** *Planed Tasmanian oak and fresh-milled sapwood.* Two paper values a half-step apart. Surface is the page; Neutral is anything laid on top of it — project cards, filter chips, the footer, the Contact page's detail panel — so those elements read as a slightly different stock, not a floating object.
- **Subtle (#EAD3C4):** *Sanding dust.* A pale tint of the primary ramp, used only as the fill behind the species/joinery tag on a project.
- **On-surface (#2A2318):** *Cured, hand-rubbed danish oil.* The near-black. It carries a trace of the primary's warmth, which is why body copy sits into the page rather than sitting on top of it.
- **Border (#DCD3C2):** *Raw ply edge grain.* The hairline that divides sections and separates rows — and, in this system's one deliberate exception, the frame around a photograph (see Shapes).
- **Error (#8B3A2E):** *A scorch mark from a router bit run too hot.* Derived from the primary ramp rather than imported from a stock alert red — a mistake in this system should look like a workshop mistake.

All neutrals are warm-tinted (OKLCH hue ≈ 55–65°, chroma 0.01–0.03); no value in this system has R = G = B. The primary ramp bends from a dusty orange in its tints (Subtle) toward near-black in its shades (Error, On-surface), so the family reads as one pigment rather than a mechanical gradient.

## Typography

Two families, split strictly by job.

**Fraunces** carries the voice — every display size, every section heading, and every paragraph of running prose (the home-page philosophy statement, the About-page bio, project narratives). It's a variable serif with real optical-size and soft/wonk axes, which is what lets it hold up at 72px without going thin and fragile, and what makes body-size paragraphs read as *drawn* rather than *set* — the right quality for a site about hand tools. Fallback: `Fraunces, "Source Serif 4", Georgia, serif`. SIL Open Font License, self-hosted.

**Public Sans** carries the apparatus — navigation, the MENU toggle, buttons, filter chips, form labels, captions, and every species/joinery tag. It's a humanist grotesque chosen for warmth over the more common geometric default (Inter, Helvetica-adjacent stacks read cold against Fraunces and would flatten the pairing back to a generic SaaS look). Fallback: `"Public Sans", "Helvetica Neue", Arial, sans-serif`. SIL Open Font License, self-hosted.

No monospace face is in this system. Project dimensions and timber names are prose-weight facts, not dense tabular data — if an admin or inventory view is ever added, it should borrow a different register rather than stretch Heartwood to cover it.

The scale runs 12 → 72px on a hand-broken ≈1.333 editorial ratio, hand-tuned wider at the top so Display clears Headline-lg decisively — this is the size used once per page, for the single large, intentional section title ("Home", "About", "Past Works", "Get in Touch"). Headline-lg (40px) opens named sub-sections within a page ("Selected Work", "Method", "How a Commission Runs"). Headline-md (30px) is reserved for the two Past Works era headings — large enough to read as page structure, not a caption. Headline-sm (22px) sets individual project titles. Tracking is optical: −0.02em at Display, neutral through body, +0.1em on uppercase labels. Line height moves inversely with size, 1.05 at Display to 1.7 at body-lg. Only two weights per family are used (Fraunces 400/600, Public Sans 400/500) and no third is permitted — hierarchy comes from family, size, and space, not from a weight ladder.

## Layout

A single-column, flush-left layout throughout — headlines, empty states, and the contact form all sit left-aligned; nothing in this system is centered. Outer margins are generous: **128px at desktop (≥1024px, designed against a 1440px frame), collapsing to 24px below 768px** (designed against a 375px frame). Body copy — the philosophy statement, the About-page bio, project narratives — is capped at a **68-character measure**, since that content is meant to be read in full.

Spacing runs on a strict **8px base** (`xs` 4px through `xl` 64px), with the 128px outer margin as the one deliberate exception for page-level breathing room.

**Home**'s hero is asymmetric on purpose: the best project photo runs large at 16:9, full-bleed, with the philosophy statement offset beside or beneath it rather than overlaid on the image — the photograph carries the first impression, not a hero graphic. Below it, a Selected Work teaser shows 2–3 recent project cards in a single row on desktop; on mobile it collapses to one featured card with a link through to the full Past Works page, rather than stacking all three — a teaser that becomes a second full scroll isn't a teaser anymore.

**Past Works** runs a strict **two-column grid on desktop, one column on mobile**, split into two eras (Post-TAFE, Pre-TAFE) by an `era-heading` and a hairline rule, with `filter-chip` pills above the grid ("All", "Post-TAFE", "Pre-TAFE," each carrying a project count) that toggle which era sections are visible without re-laying-out the grid itself.

**About** is a single prose column at the 68-character measure, broken by two full-width photographs (workshop bench, then a portrait of John working) — exactly the rhythm of long-form reading interrupted by evidence, not decoration.

**Contact** splits into a form column and a details panel on desktop (`form-panel`, Neutral fill) carrying email, phone, location, lead time, and the three-step "how a commission runs" sequence; on mobile the panel stacks below the form.

Buttons are full width on mobile with a 44px minimum touch height; on desktop they size to content with the standard `md` padding.

## Elevation & Depth

Heartwood is flat almost everywhere. Depth comes from two devices:

1. **Tonal layering** — the half-step between Surface (`#FBF8F2`) and Neutral (`#F4EFE6`). Project cards, filter chips, the Contact details panel, and the footer are a slightly different paper stock laid on the page, not a floating object with a shadow under it.
2. **Hairline rules** — 1px in Border (`#DCD3C2`), used to divide sections, separate rows, and mark era boundaries on Past Works — never to draw a box around content.

The one exception is the full-size image lightbox opened from a project card: it sits on a warm-tinted scrim (`on-surface` at 70% opacity) with a soft shadow — `0 12px 32px rgba(42, 35, 24, 0.18)`, light falling from directly above — because this is the one moment content genuinely floats above the page rather than sitting on it. No other element in the system uses a shadow.

## Shapes

Radius is small and hierarchical, never uniform. Project photography — the hero, every Past Works tile, the About-page workshop and portrait shots — is **always `none` (0px)**, square-cornered and full-bleed, no overlay text and no crop into a rounded frame, because a joint line or grain match has to read true at its actual edge. Cards take `sm` (2px), buttons and inputs take `md` (4px) since they're handled rather than looked at, and `full` (9999px) is reserved for pill-shaped elements — the species/joinery chip, the availability badge, and the filter chips — marking all of them as one class of object (a label, not a container).

**Photograph frames.** Every photograph on the site carries a 1px solid `border` (`#DCD3C2`) rule around it — a quiet mat-board edge, warm-toned rather than a stark black keyline. This is this system's one deliberate exception to "hairlines never enclose": a photograph is the one thing in Heartwood allowed a full box, because it reads as the picture being *mounted*, not as UI chrome. (The DESIGN.md component schema has no `borderColor` sub-token, so this value is specified here in prose and is normative regardless.) No other element — card, chip, input, panel — is boxed; they're separated by tone and hairline rules only.

Interactive borders are 1px solid `border` at rest and 1px solid `primary` on focus, with a 2px offset focus ring in `primary` (clears 3:1 against both Surface and Neutral).

## Components

**Navigation.** `nav-bar` is a Surface-fill bar with a bottom hairline `divider`, wordmark flush-left ("WooDinh" in Fraunces headline-sm weight, with the trailing mark in `primary`), links flush-right. `nav-link` sits in `secondary` at rest; `nav-link-active` — the current page only — sits in `primary`. On mobile, the links collapse behind `nav-toggle`: plain label-caps text reading "MENU" (never an icon), on-surface at rest, switching to "CLOSE" and `primary` when the full-screen overlay is open. The overlay is Surface fill with the same vertical `nav-link` list, no animation beyond an instant show/hide.

**Buttons.** `button-primary` is a solid `primary` fill with Surface text in `label-caps`, used for the one commission-facing action per screen ("Send Enquiry," "Enquire About a Commission"). `button-secondary` is a `neutral` fill with `primary` text, for lower-stakes actions ("View All Projects," "Load More"). There is no third tier; a screen needing a third action has too many actions. Hover on primary darkens to `#7A3B24` — no lift, no scale, no shadow.

**Links (`link` / `link-hover`).** Inline text links inside prose — "Enquire About a Commission" at the end of the About page, "Enquire About a Piece Like This" on a project detail — are `primary` and underlined at rest, since color alone isn't a safe signal for the roughly 8% of visitors who can't reliably distinguish red-brown from body text. Hover deepens to `#7A3B24`.

**Project cards (`card`).** `neutral` fill, 2px radius, 32px padding, no border and no shadow beyond the photograph's own frame — the tonal step against Surface is the card's only separation from the page. Each holds one framed photo (4:3, or square where the crop calls for it), a `project-title` (headline-sm, switching to `project-title-hover` in `primary` on hover/focus), one or more `chip-species` tags, and a `text-meta` line for year and timber. This is the one component used everywhere a project appears — Home's teaser, the Past Works grid, and a project's own detail page — so era or context never changes its shape, only its surrounding layout.

**Era headings (`era-heading`).** Past Works' two sections — "2022 — Now" and "2018 — 2021" — are headline-md, on-surface, each followed by a hairline `divider` running the width of the grid. They're page structure, sized to match, not a small caption sitting above a filter.

**Filter chips (`filter-chip` / `filter-chip-active`).** Pill-shaped, `neutral` fill at rest with `secondary` text; the active chip switches to `primary` fill with Surface text. Each carries its label and a project count ("Post-TAFE (6)"). Selecting a chip is instant, no crossfade — toggling which era section is visible, not re-fetching or re-ordering the grid.

**Chips (`chip-species`).** Pill-shaped, `subtle` fill, dark clay text (`#6B311D`), `label-caps` type. Used only to name timber species or joinery technique (e.g., "Blackwood," "Through-dovetail"). Never used as a generic status tag — that's what filter chips and the availability badge are for, separately.

**Availability badge.** The only element permitted to use `tertiary`. If included, it appears once, on the Contact page, paired with the words "Currently accepting commissions" — color is never the only signal.

**Timeline labels.** Used on the About page's training section (Certificate III in Cabinet Making, TAFE NSW, 2022; six self-taught years prior). `label-caps` in `secondary`, left of a hairline `divider` running the length of that era's entry — the same plain, undecorated device Past Works uses at page scale, here used inline.

**Inputs.** Surface fill, 1px `border` rule, 4px radius, `body-md` size — deliberately not a smaller UI size, so the contact form doesn't feel like a support ticket. Error state switches text to `error` and the rule to `error`, always paired with a written message (e.g., "Enter a valid email address").

**Contact details panel (`form-panel`).** `neutral` fill, 64px padding, `body-sm` typography for its content — email, phone, location, and typical lead time ("Typically 8–14 weeks from deposit to delivery"), followed by a three-item `step-marker` sequence ("01 Conversation," "02 Drawing & Deposit," "03 Bench Work") with the numeral in `primary` label-caps and the description in `body-sm` on-surface.

**Form success (`form-success`).** The sent-enquiry confirmation ("Thank you — your enquiry has been sent. John replies within a few days.") is plain `body-md` on-surface text on Surface — deliberately not a colored banner. A "success green" here would reach for `tertiary`, which is reserved exclusively for the availability badge; borrowing it would spend the one thing that makes that badge legible.

**Footer.** `neutral` fill, `secondary` text, `body-sm`, 64px padding. Identical on all four pages: workshop location, email, and an Instagram link if one is used.

## Do's and Don'ts

- **Do** keep project and workshop photography at `rounded.none` always, framed with the 1px `border` mat and nothing else. A rounded corner or missing frame reads as a template; the frame is what makes the photo read as mounted work rather than a floating asset.
- **Don't** use `tertiary` (#45695E) anywhere but the single availability badge — not as a "success" color for the sent-enquiry state, not as a filter-chip active color, nowhere else. Its legibility as a signal depends on appearing nowhere else.
- **Do** run Past Works as a strict two-column grid (one column on mobile) with `era-heading` sections and `filter-chip` toggles above it — the era is page structure, not a tab that swaps layouts.
- **Don't** center anything — headlines, the contact form, empty states, the MENU overlay. Heartwood is flush-left throughout; the hero's asymmetric photo placement is the system's one loud gesture and it isn't repeated as a centered layout elsewhere.
- **Do** cap body measure at 68 characters for the philosophy statement, the About-page bio, and project narratives — they're meant to be read in full.
- **Don't** add a third button tier or a third font weight to either family. Fraunces stays 400/600, Public Sans stays 400/500, and buttons stay primary/secondary. If a heading isn't reading as a heading, give it more space above it, not more weight; if a screen wants a third action, it has too many actions.
- **Do** pair the availability badge, and any input error state, with a written word — never color alone.
- **Don't** put a border or box around anything except a photograph. Cards, panels, and chips are separated by tone and hairline rules only; the photo frame is the system's one deliberate exception, and it stays rare by staying exclusive to photography.
- **Don't** use pure `#FFFFFF` or `#000000` anywhere, including in exported PDFs of the portfolio or image mattes. Every neutral here is warm-tinted, and an untinted value beside them reads as a defect, not a highlight.
