# Experiencia referente Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Five interaction upgrades (motion layer, AI search that lights the city, swipe diagnostic, service constellation, human/machine mode) that make the site itself the demo.

**Architecture:** Pure modules carry the logic and the tests (`lib/search/*`, `lib/diagnostic.ts`, `lib/constellation.ts`, `lib/llms.ts`). Client components receive light views built on the server. The motion layer is CSS-first, with a few small client components in the root layout.

**Tech Stack:** Next.js 15.5, React 19, three r185 / R3F 9 (city highlight only), Vitest.

**Spec:** `docs/superpowers/specs/2026-12-02-experiencia-referente-design.md`

## Global Constraints

- Palette: #EEE3CC, #151515, #00C2B5 (digital and active only), #005C56 for accent text; never violet; no bloom; no sound.
- Movement only for `(hover: hover) and (pointer: fine)` where it is pointer-driven; none under `prefers-reduced-motion`.
- Client files never import `servicesCatalog`, `pricingCatalog` (except `formatPrice`, as the quick quote does) or `projectsCatalog`; they receive views.
- Copy in `site-copy` (es shape, en parity); titles 6–9 words, leads ≤ 22 words.
- No manual `useMemo`/`useCallback`; no destructuring assignment to object members.

## Review Focus

1. Typing in the hero search on a phone must not move or zoom the page (font size ≥ 16 px; the dropdown stays inside the viewport).
2. A query with accents, upper case or typos ("pagina", "WHATSAPP", "whatsap") still finds its match.
3. A swipe that is cancelled half-way returns the card; a fast flick counts even when short.
4. Every new interaction also works from the keyboard (search: arrows and Enter; diagnostic: arrow keys and buttons; constellation: focusable units).
5. `/llms.txt` lists only real data: prices from the price list, no invented figures.

---

### Task 1: Motion layer

**Files:** Create `app/[locale]/template.tsx`, `components/site/route-progress.tsx`, `components/site/cursor-label.tsx`, `components/site/magnetic.tsx`, `components/site/reveal-words.tsx`. Modify `app/[locale]/layout.tsx` (or root layout), `app/globals.css`.

- [ ] The template wraps each page in `.page-enter` (CSS animation, 280 ms, ease-out; none under reduced motion).
- [ ] Route progress: starts on an internal link click, completes when the pathname changes, and is capped by a timeout.
- [ ] Cursor label: elements with `data-cursor="Ver"` show a bubble that follows the pointer (fine pointer only).
- [ ] Magnetic: `.btn--primary` and `.city-chip` move toward the pointer by at most 6 px and spring back.
- [ ] Reveal words: section titles split into words with a staggered rise when they enter the viewport.
- [ ] Verify at 1440 and 390: no console errors, no overflow, reduced motion turns it all off.

### Task 2: AI search that lights the city

**Files:** Create `lib/search/match.ts`, `lib/search/synonyms.ts`, `tests/search/match.test.ts`, `components/home/hero-search.tsx`, `lib/assistant-store.ts`. Modify `lib/data/views.ts` (`searchView(locale)`), `lib/city/store.ts` (`highlight`), the city scene (pulse rings), `components/home/city-hud.tsx` (matched pins), `components/chat/terminal-chat.tsx` (draft prefill), `components/home/hero.tsx`, `site-copy`.

- [ ] Tests: accent and case folding; synonyms ("whatsapp" → the WhatsApp agent; "pagina" → web); prefix and typo tolerance (one edit for tokens of at least 5 letters); city solutions rank above catalogue services; an empty or one-letter query returns nothing; at most 5 results.
- [ ] `match(query, index): SearchHit[]`, where `SearchHit = { id, kind: "city" | "service" | "demo", title, href, business?, priceCop, monthly, score }`.
- [ ] The hero input shows a listbox, with arrows and Enter; matching businesses glow in the city; the last row asks the agent; suggestion chips.

### Task 3: Diagnóstico express

**Files:** Create `lib/diagnostic.ts`, `tests/diagnostic.test.ts`, `components/home/swipe-diagnostic.tsx`. Modify the home closing section and `site-copy`.

- [ ] Tests: six questions, each with the answer that reveals a gap and the solution that closes it; results are the top 3 gaps in priority order; maturity = good answers / 6; the brief lists the answers; all solutions resolve to real services with prices.
- [ ] Swipe: pointer drag with rotation, a threshold or a velocity above 0.11 px/ms, spring back; keyboard and buttons; result with ring, three solutions, WhatsApp and diagnosis.

### Task 4: Service constellation

**Files:** Create `lib/constellation.ts`, `tests/constellation.test.ts`, `components/site/service-constellation.tsx`. Modify `app/[locale]/servicios/page.tsx`, `lib/data/views.ts`, `site-copy`.

- [ ] Tests: nine units evenly placed; every service has a position on its unit's arc and stays inside the viewBox; objective filters map to real units and services.

### Task 5: Human / machine mode

**Files:** Create `lib/llms.ts`, `app/llms.txt/route.ts`, `tests/llms.test.ts`, `components/site/machine-mode.tsx`. Modify the footer and `site-copy`.

- [ ] Tests: the text names the firm, the nine units, key services with prices taken from the price list, and the channels; it contains no secrets or env values; it is static.
- [ ] The footer switch opens a terminal panel with the text and a link to `/llms.txt`.

### Task 6: Verification and preview

- [ ] `npm test`, typecheck, lint, clean build; Playwright at 1440 × 900 and 390 × 844 across the home and `/servicios`: interactions, 0 console errors, 0 CSP violations, no overflow; reduced-motion pass.
- [ ] Docs (CLAUDE.md, DESIGN.md, README); push the branch for a Vercel preview; no merge until the owner reviews.
