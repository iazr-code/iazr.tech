---
name: IA-ZR
description: Consulting firm site on a 60-30-10 palette. Marfil Antiguo grounds, Negro Piano structure and dark bands, Turquesa Surf for actions and highlights, alternating section grounds.
colors:
  marfil: "#eee3cc"
  marfil-up: "#f7f1e3"
  marfil-deep: "#e4d7bc"
  marfil-line: "#d8c9aa"
  paper-ivory: "#fbf7ee"
  paper-white: "#fffdf8"
  piano: "#151515"
  piano-up: "#1f1f1f"
  piano-deep: "#101010"
  paper-dark: "#262626"
  engine-surface: "#2a2a2a"
  turquesa: "#00c2b5"
  turquesa-ink: "#005c56"
  muted-light: "#4a4336"
  muted-dark: "#b3aa96"
  hairline: "color-mix(in oklab, var(--p-ink) 14%, transparent)"
  hairline-strong: "color-mix(in oklab, var(--p-ink) 28%, transparent)"
  input-stroke: "color-mix(in oklab, var(--p-ink) 24%, transparent)"
  destructive: "#9f2a1c"
  destructive-dark: "#ffb4a6"
  success: "#1c6a3e"
  success-dark: "#8fd3a8"
  warning: "#8a5a00"
typography:
  display:
    fontFamily: "Host Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(40px, 2.75vw + 32px, 72px)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Host Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(30px, 1.4vw + 24px, 48px)"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Host Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(22px, 0.5vw + 20px, 28px)"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "Host Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(18px, 0.2vw + 17px, 20px)"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Host Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  small:
    fontFamily: "Host Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Host Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.3
  data:
    fontFamily: "JetBrains Mono, ui-monospace, SF Mono, Consolas, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: "8px"
  md: "12px"
  lg: "20px"
  btn: "8px"
  data: "4px"
  pill: "9999px"
spacing:
  nav: "72px"
  section-top: "120px"
  section-bottom: "72px"
  gutter-page: "80px"
  gutter-grid: "24px"
  wrap-max: "1280px"
  btn-height: "44px"
components:
  button-primary:
    backgroundColor: "{colors.turquesa}"
    textColor: "{colors.piano}"
    rounded: "{rounded.btn}"
    padding: "0 24px"
    height: "{spacing.btn-height}"
    typography: "{typography.body}"
  button-primary-hover:
    backgroundColor: "color-mix(in oklab, #00c2b5 86%, #eee3cc)"
  button-secondary:
    backgroundColor: "color-mix(in oklab, var(--foreground) 8%, transparent)"
    textColor: "var(--foreground)"
    rounded: "{rounded.btn}"
    padding: "0 24px"
    height: "{spacing.btn-height}"
  nav:
    backgroundColor: "{colors.piano}"
    textColor: "{colors.marfil}"
    height: "{spacing.nav}"
  card:
    backgroundColor: "var(--p-paper)"
    border: "1px {colors.hairline}"
    rounded: "{rounded.lg}"
    padding: "24px"
  status-pill-accent:
    backgroundColor: "{colors.turquesa}"
    textColor: "{colors.piano}"
    rounded: "{rounded.pill}"
    typography: "{typography.label}"
  segmented-on:
    backgroundColor: "{colors.turquesa}"
    textColor: "{colors.piano}"
    rounded: "{rounded.pill}"
  input:
    backgroundColor: "var(--p-paper)"
    textColor: "var(--foreground)"
    rounded: "{rounded.sm}"
    padding: "12px 16px"
    height: "48px"
  chart-mark:
    backgroundColor: "{colors.turquesa-ink}"
    rounded: "{rounded.data}"
---

# Design System: IA-ZR

## Overview

**Creative North Star: "The Consulting Ledger"**

A warm marfil page with Negro Piano structure and one turquoise signal. The site sells a firm, so its most elaborate objects are information made legible: service sheets with prices and exclusions, a filterable portfolio, a price table, and tools in the Lab that run in the browser. Decoration never competes with that.

Density is calm and editorial: one idea per section, generous top air, medium-weight grotesk headlines with tight tracking, lists ruled by hairlines instead of boxed. Dark Negro Piano bands (the hero, IA-ZR Control, the Lab, inner-page headers) give rhythm and authority; turquoise marks the one primary action, active states and chart highlights.

**Key characteristics:**
- 60-30-10: marfil grounds, piano text and dark bands, turquoise accents.
- Every section names its ground; neighbours never share one.
- Host Grotesk 500 for display, 400 for text; JetBrains Mono for codes (U01…), numbers in tables and data inside windows.
- Soft radius scale (8 / 12 / 20), tonal secondary buttons, a turquoise primary with piano text.
- WebGL only inside `[data-world-frame]` boxes (hero and the cases viewer); no glow, no bloom, no glass.

## Colors

### Roles (60-30-10)
- **Marfil Antiguo #EEE3CC (60%)**: page and section grounds; its steps are marfil-up #F7F1E3 (white ground), marfil-deep #E4D7BC (sand and poster grounds) and the papers #FBF7EE / #FFFDF8 inside cards.
- **Negro Piano #151515 (30%)**: all text on light grounds, the nav, the dark bands (night #151515, engine #1F1F1F, deep #101010) and the featured package card on light grounds.
- **Turquesa Surf #00C2B5 (10%)**: the primary button fill (with piano text), active states (segmented controls, active nav underline, accent pills), chart and score highlights, focus outline on dark grounds, the assistant button ring.
- **Turquesa texto #005C56**: accent text on light grounds (eyebrows, unit codes, links that need colour, check icons). It replaces the brief's #00857C, which fails AA on marfil.

### Verified contrast (WCAG 2.x)

| Pair | Ratio | Level |
| --- | --- | --- |
| Piano #151515 on marfil #EEE3CC | 14.34:1 | AAA |
| Piano on marfil-up #F7F1E3 | 16.21:1 | AAA |
| Piano on marfil-deep #E4D7BC | 12.82:1 | AAA |
| Muted #4A4336 on marfil | 7.68:1 | AAA |
| Muted on marfil-deep | 6.87:1 | AA |
| #005C56 on marfil | 6.19:1 | AA (AAA for large text) |
| #005C56 on marfil-up | 7.00:1 | AAA |
| Marfil on piano | 14.34:1 | AAA |
| Muted-dark #B3AA96 on piano | 7.92:1 | AAA |
| Turquoise #00C2B5 on piano | 8.16:1 | AAA |
| Piano on turquoise (primary button) | 8.16:1 | AAA |
| Brick #9F2A1C on marfil (errors) | 5.84:1 | AA |
| Brief #00857C on marfil | 3.55:1 | fails AA (not used) |
| Turquoise on marfil | 1.76:1 | never as text |

### Status
Brick (destructive) for field errors, green (success) for "operating" dots and success states, amber (warning) for partial results. On dark grounds they switch to #FFB4A6 / #8FD3A8. Status always ships with an icon and a label, never colour alone.

### Named rules
**The One Signal Rule.** Turquoise is the only hue. It fills, underlines and highlights, but it is never a text colour on marfil. Violet is never used.

**The Piano Text Rule.** On a turquoise fill the label is always Negro Piano.

### Section grounds

Every section declares its ground class; the shared rule in `app/globals.css` turns each ground's `--p-*` values into the semantic tokens (`--background`, `--foreground`, `--muted-foreground`, `--accent-text`, `--line`…), so a component reads correctly on any ground.

| Ground | Background | Text | Secondary | Accent text |
| --- | --- | --- | --- | --- |
| `g-ivory` | #EEE3CC | #151515 | #4A4336 | #005C56 |
| `g-white` | #F7F1E3 | #151515 | #4A4336 | #005C56 |
| `g-sand`, `g-poster` | #E4D7BC | #151515 | #4A4336 | #005C56 |
| `g-night`, `g-slate`, `g-cobalt` | #151515 | #EEE3CC | #B3AA96 | #00C2B5 |
| `g-engine` | #1F1F1F | #EEE3CC | #B3AA96 | #00C2B5 |
| `g-deep` (footer) | #101010 | #EEE3CC | #B3AA96 | #00C2B5 |

Home order (visual first): hero night with the living MiPyme city → live studio engine → nine-unit matrix ivory → projects white → interactive method ivory → packages night → founder poster → express check night → FAQ + diagnosis CTA white → footer deep. Inner pages open with a night header (breadcrumbs, eyebrow, h1, lead) and then alternate light grounds with at most one dark band. The cases viewer section stays transparent so the WebGL canvas shows through.

## Typography

**Display and body:** Host Grotesk (ui-sans-serif, system-ui). **Data:** JetBrains Mono.

- **Display** (500, clamp 40–72px, 1.02, −0.04em): one h1 per page.
- **Headline** (500, clamp 30–48px, 1.08): section h2.
- **Title** (500, clamp 22–28px, 1.2): card and block titles.
- **Lead** (400, clamp 18–20px, 1.5, muted): the paragraph under each h2, max 64ch.
- **Body** (400, 16px, 1.6); **Small** (14px) for secondary lines; **Label** (500, 13px, sentence case) above lists.
- **Mono** (13px): unit codes (U01…), lab numbering, numbers in tables and window data. Eyebrows on dark headers use mono 13px uppercase with 0.08em tracking.

Big numbers (hero KPI, prices) use proportional figures; table columns use tabular figures.

## Layout

- **Wrap:** `min(100% - 2 × gutter, 1280px)`; gutter 80px from 1024px, 48px from 640px, 24px below.
- **Grid:** 12 columns with a 24px gutter from 1024px; one column below, no horizontal overflow from 360px.
- **Section box:** 120px top and 72px bottom (96/48 on phones). Inner sections use content height (`!min-h-0`).
- **Inner-page header:** night ground, nav height + 40px top, breadcrumbs with BreadcrumbList JSON-LD.
- **Breakpoints:** 640px (stacked button rows), 768px, 1024px (12-column grid), 1360px (full desktop nav; below it the command button and the burger sheet).

## Components

- **Buttons:** 44px tall, 8px radius. Primary is turquoise with piano text, one per view; secondary is a tonal 8% wash of the current ink. Hover lifts 1px; active presses `translateY(1px) scale(0.985)`.
- **Navigation:** fixed Negro Piano bar; links in marfil 80% with a turquoise underline that draws on hover and stays on the active route. "Servicios" opens a mega menu with the nine units (icon tile, code, name, summary). Right side: ES/EN, COP/USD, the turquoise "Solicitar diagnóstico". Below 1360px a full sheet lists every link, the units and both switches.
- **Segmented control** (currency, case type, BI period): a pill track at 10% ink; the active item is turquoise with piano text (`seg--light` uses ink on light grounds).
- **Price:** "Desde" and the unit in muted text, the value in ink 600, following the global COP/USD switch.
- **Cards:** unit, need, service, client path, lab, project and package cards are paper on the ground with a 1px hairline and 20px radius; linked cards lift 2px and darken their hairline. Project cards carry a 16:10 cover that zooms 1.03 on hover.
- **Status pills:** accent (turquoise fill, piano text) for real projects, working demos and products; outline for simulations, concepts and reference cases.
- **Filters:** one row on a paper panel: labelled selects (44px), segmented controls and a live result count.
- **Pricing:** packages (the featured one inverts its ground), monthly plans, and the 41-line tariff table with a sticky head.
- **Forms:** 48px fields on paper, 8px radius, turquoise focus outline, brick error text under the field, radio "choice" pills, consent checkbox, hidden honeypot.
- **FAQ:** native `details` rows ruled by hairlines; the chevron turns 90°.
- **Floating assistant:** a piano pill button with a turquoise ring at the bottom right (icon only on phones) opens a dark chat panel; Escape closes it and returns focus. If its code cannot load, the panel shows a recovery message (reload or retry, plus WhatsApp and email), never a crashed page.
- **Explore-live bar (hero):** a turquoise live dot, one 34px chip per studio demo and the command palette chip; chips scroll horizontally on phones.
- **Live studio:** five tab buttons (56px, icon + label, turquoise underline when active) over one surface panel that mounts only the selected demo, with its honest status pill.
- **Unit matrix:** paper tiles with a piano icon tile, the unit code, a 120×48 schematic (ink lines, one accent, CSS motion that stops under reduced motion), a short name, one line and the entry price; the chosen unit opens a Negro Piano quick-view panel (sticky on desktop, inline under the tile on phones).
- **Method timeline:** five numbered steps on a hairline track filled in turquoise up to the active phase; the panel swaps a phase schematic, one sentence and the deliverable.
- **Project quick view:** a native modal dialog with the cover, status, summary, result or expected impact, stack and links to the sheet and the 3D viewer.
- **Certifications ribbon:** filter chips per issuer over a horizontally scrolling row of marfil cards with verify links.
- **Social tiles:** inline SVG glyphs in a 36px circle (marfil on piano on light grounds, inverted on dark).
- **Hero search ("¿Qué quieres lograr?"):** a 56px pill field under the lead with a turquoise focus ring; a piano list of up to five results (city solutions first, then service sheets and studio demos) with their "desde" price, and a last row that hands the question to the agent; matching businesses get turquoise pins and pulse rings in the city. Suggestion chips sit below. From 640px up the list opens above the field when the hero would cut it below (the label fades while it covers it) and shrinks to the room it has; on phones the price drops under the title and the field lifts so the list fits. The first Escape closes the list and keeps the words, the second clears them.
- **Express check:** six marfil cards stacked three deep on the piano table; drag (with SÍ/NO stamps), flick, the No/Sí pills or the arrow keys answer, and the card beneath rises while the answered one is thrown. Dots and "Atrás" sit under the buttons. The result: an orientative maturity ring, three solutions with icon, "desde" price and sheet link, WhatsApp with every answer, the diagnosis link and "Volver a empezar".
- **Service map (`/servicios` header):** a marfil IA-ZR core with a slow turquoise ring, nine unit nodes (piano disc, icon, code) on an ellipse, one-line labels on small piano chips toward the core, and 190 satellites in two staggered rows on each unit's arc. Hovering or focusing a unit turns it turquoise, draws its spoke and arc and lists its services beside the map (below on phones); objective chips light matching units and satellites and dim the rest. Phones: the first tap previews, the second opens; chips scroll in one row.
- **Human · Machine switch (footer):** a two-option pill whose thumb slides; "Máquina" opens the `/llms.txt` text in a terminal dialog (three dots, mono text with turquoise headings) that types itself in, with "Copiar texto" and "Abrir /llms.txt".

## Data visualisation

- One series per chart, no legend box (the title names it); bars at most 24px thick with a 4px rounded data end, square at the baseline; hairline solid gridlines.
- Series colour: #005C56 on light grounds (7.37:1 on paper), turquoise on dark grounds. Text always wears text tokens, never the series colour.
- Hover and keyboard focus show a tooltip per bar (value first, label second); every chart has a table view.
- Millions read "$ 2.293 M" in Spanish and "$2.29B" / "$187M" in English; amounts under a million are written in full.
- Scores (security check, assessments) use a radial meter with the number as text and an accessible name ("Puntaje: 72 / 100").
- Sample data is always labelled "Simulación · datos de ejemplo".

## Reference-case covers

`scripts/build-project-covers.mjs` writes 19 SVG covers (1200×750) to `public/images/projects/`, one per reference case: a piano or marfil ground with a schematic of the case (pipeline, dashboard, radar, NFC, MGA tree…), a turquoise unit-code chip and the tag "caso demostrativo · datos de ejemplo". Real projects keep their own screenshots.

## WebGL frames

One transparent fixed canvas draws only inside `[data-world-frame]` elements, each with its own scissor box and optional opaque clear colour (`data-world-clear`). A frame can register a portal (its own scene and camera); the renderer then draws that scene with the viewport set to the whole frame and the scissor to its visible part. The cases viewer on `/proyectos` shows the nine real projects as curved planes. Under reduced motion, save-data or no WebGL, a static image shows in the same frame.

## The hero city

The hero is a dark frame; the words sit in their own column (left on desktop, above on phones) and never over the city. The city is a maqueta on the piano table: marfil buildings and lots, a darker marfil street plate, graphite figurines, motos and cars, cream trees. Each of the five MiPymes has a trade silhouette (striped awning, terrace with umbrellas, clinic floors with a cross, sawtooth workshop, office tower with fins); the IA-ZR building carries a billboard that cycles the nine real projects and the agent drone circles it. Turquoise means digital only: when a business opens, its windows light up and its three solutions appear as effects (a screen, a map pin or review stars, a chart, QR or sensor pulses, chat bubbles, a shield of lines, data pulses to a cloud or along a flow, an annex rising), staggered as the camera arrives. The camera is a perspective lens (30°) with a slow idle drift and a damped flight to the business, which it shifts left of a side card or above a bottom sheet. Pins are dark pills with a hairline stem; chips are 42px pills on a fade at the bottom of the frame (left-aligned on wide frames); the panel is a marfil card (side) or sheet (phone) with label, "desde" price, a turquoise "Lo quiero" (WhatsApp with the brief) and "Ver ficha". The city lights up as businesses are transformed; at five of five a card offers the diagnosis. A pitch ball can be kicked.

## Motion

Exponential ease-out (`cubic-bezier(0.2, 0.8, 0.2, 1)`): 160ms in, 260ms out. Entrances run once; the mega menu and the assistant panel scale in from their origin in about 220ms. Every animation stops under `prefers-reduced-motion`.

The motion layer: each page rises in over 300ms; a 2px turquoise bar runs at the top while a route loads; on fine pointers a turquoise label follows the cursor over media and cards ("Ver", "Abrir", "Arrastrar") and primary buttons pull up to 6px toward it; section titles reveal word by word as they enter. Thrown and returning cards use `cubic-bezier(0.32, 0.72, 0, 1)` (300ms out, 420ms back).

## Do's and Don'ts

### Do
- Give every section a ground class and alternate them.
- Keep one turquoise primary button per view, with piano text.
- Use #005C56 for accent text on light grounds.
- Label every demo, simulation and reference case honestly.
- Keep WebGL inside its frames and their sections transparent.

### Don't
- Don't set turquoise text on marfil, and never use violet.
- Don't stack two sections with the same ground.
- Don't put the catalogues in client bundles; pass light views.
- Don't show figures, clients or reviews that are not in the record.
- Don't use glow, bloom, glass or gradient text.
