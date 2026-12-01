# Ciudad MiPyme viva Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the home hero's neural core with a living, tappable miniature city of five MiPymes whose transformations sell IA-ZR's services, and harden the security headers.

**Architecture:** The city is a new WebGL frame (`data-world-frame="city"`) drawn by the existing fixed canvas through a per-frame portal (its own scene and camera). Pure modules (data, layout, camera, ball) carry the logic and the tests. A DOM layer in the hero (pins, chips, panel) handles input, so the canvas never captures gestures.

**Tech Stack:** Next.js 15.5, React 19, three r185, @react-three/fiber 9, @react-three/drei 10, Zod, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-30-ciudad-mipyme-design.md`

## Global Constraints

- Palette: #EEE3CC marfil, #151515 piano, #00C2B5 turquesa (digital only), #005C56 accent text; never violet; no bloom, glow or glass; no sound.
- Client files never import `servicesCatalog`, `pricingCatalog` or `projectsCatalog`; they receive views.
- On-demand code: `importWithRetry` + `ChunkBoundary`, never a throw during render.
- No manual `useMemo`/`useCallback`; no `[a.b, a.c] = f()`.
- Copy: es defines `site-copy` shape, en matches; city labels ≤ 6 words.
- Every API route: Zod + per-IP rate limit.

## Review Focus

1. A phone user scrolling over the city must scroll the page, never rotate the scene: the canvas keeps `pointer-events: none` and the city adds no listeners on it.
2. A visitor with reduced motion, save-data or no WebGL still reaches every business: chips and the panel work over the poster (test: panel rendering from the view without any 3D).
3. A price that is null in the catalogue shows "A la medida", never "$ 0" (test in Task 2).
4. Switching COP/USD while a panel is open updates its prices (the panel reads the currency store).
5. A huge or malformed CSP report never crashes or echoes: 413 for > 16 KB, 400 for bad JSON, 204 otherwise (tests in Task 1).

---

### Task 1: Security headers and the CSP report endpoint

**Files:** Modify `next.config.ts`. Create `app/api/csp-report/route.ts`, `tests/api/csp-report.test.ts`. Modify `lib/security/rate-limit.ts` (add `cspReportLimiter`).

**Interfaces:** Produces `POST /api/csp-report` → `204` | `400` | `413` | `415` | `429`.

- [ ] Tests: legacy `application/csp-report` body → 204; `application/reports+json` array → 204; malformed JSON → 400; > 16 KB → 413; `text/plain` → 415; the 31st report from one IP in 10 min → 429; the logged line has no query string.
- [ ] Implement the route (read text with a 16 KB cap, parse, Zod-validate both shapes, log one compact `console.warn` line per violation).
- [ ] Headers: Permissions-Policy without `publickey-credentials-*`; `Cross-Origin-Resource-Policy: same-origin` with `cross-origin` overrides for `/images/*`, `/icons/*`, `/proyectos/*`, `/textures/*`, share images; `Access-Control-Allow-Origin` = site origin; CSP gains `report-uri /api/csp-report; report-to csp-endpoint`; `Reporting-Endpoints: csp-endpoint="/api/csp-report"`.
- [ ] Run `npx vitest run tests/api/csp-report.test.ts` → PASS.

### Task 2: City data, view and copy

**Files:** Create `lib/data/city.ts`, `tests/city/city-data.test.ts`. Modify `lib/data/views.ts`, `lib/i18n/site-copy.ts`, `lib/data/pricingCatalog.ts` (landing `fromCop: 500000`).

**Interfaces:**
- `type CityBusinessId = "tienda" | "restaurante" | "clinica" | "taller" | "oficina"`
- `type SolutionEffect = "screen" | "pin" | "bars" | "rings" | "bubbles" | "shield" | "pulses" | "growth"`
- `cityBusinesses: CityBusiness[]` with `{ id, name: L, solutions: [CitySolution, CitySolution, CitySolution] }`, `CitySolution = { id, label: L, serviceId, effect, variant? }`
- `cityView(locale): CityBusinessView[]` with `solutions: { id, label, unitId, href, priceCop: number | null, pricingUnit, brief, effect, variant }`

- [ ] Tests: 5 businesses × 3 solutions; ids unique; every `serviceId` resolves; all nine units covered; labels ≤ 6 words (es, en); prices equal the service's `startingPriceCop` or null for custom quotes; briefs name the business and the solution; landing line is 500000.
- [ ] Implement; run tests → PASS.

### Task 3: Pure city modules

**Files:** Create `lib/city/layout.ts`, `lib/city/camera.ts`, `lib/city/ball.ts`, `lib/city/store.ts`, `lib/city/screen.ts`, `tests/city/city-logic.test.ts`.

**Interfaces:**
- `cityLayout(seed?: number): { plate: number; blocks: Block[]; lots: Record<CityBusinessId | "hq", Lot>; fillers: Box[]; trees: Vec2[]; lamps: Vec2[]; walkLoops: Vec2[][]; roadLoops: Vec2[][]; pitch: Rect2 }` — deterministic.
- `fitDistance(radius, fovDeg, aspect): number`; `overviewPose(aspect): Pose`; `focusPose(lot, aspect, layout: "side" | "sheet"): Pose`; `Pose = { position: [x,y,z]; target: [x,y,z] }`.
- `stepBall(ball: Ball, dt: number, pitch: Rect2): { ball: Ball; goal: "left" | "right" | null }`; `kick(ball, seed): Ball`.
- `cityStore` (external store): `{ focused: CityBusinessId | null; transformed: CityBusinessId[]; goals: number }`, `openCityBusiness(id)`, `closeCity()`, `markGoal()`.
- `cityScreen`: mutable per-frame projections `{ [anchor]: { x, y, visible } }`.

- [ ] Tests: layout is deterministic and lots never overlap; every business lot is inside the plate; `fitDistance` grows when aspect < 1; a ball slows to rest; a ball crossing a goal line inside the posts reports that goal; store transitions (open marks transformed once; close keeps it).
- [ ] Implement; run tests → PASS.

### Task 4: Frame portals and the city scene

**Files:** Create `lib/world/frame-portals.ts`, `components/world/scenes/city/*`. Modify `components/world/world-canvas.tsx` (render registered portals), `components/world/world-scenes.tsx` (lazy city, drop the neural core), `components/home/hero.tsx` (city frame, chips, new copy), `app/globals.css`.

- [ ] Portal registry `registerFramePortal(frameId, { scene, camera })` / `unregisterFramePortal(frameId)`; the renderer uses viewport = full frame rect, scissor = visible part, Neutral tone mapping, then restores.
- [ ] Scene: ground, plate, blocks, filler buildings (merged), five business buildings, HQ with billboard, trees, lamps, windows (instanced, per-business colour), people and motos on loops, the drone, the pitch with ball and goals.
- [ ] Effects: one component per `SolutionEffect`, mounted when a business is transformed, staggered.
- [ ] Verify in the browser at 1440 × 900 and 390 × 844: the city draws, no console errors.

### Task 5: City HUD, agent and fallback

**Files:** Create `components/home/city-hud.tsx`, `components/home/city-panel.tsx`. Modify `lib/agent/actions.ts`, `lib/agent/run.ts`, `lib/events.ts`, `components/chat/floating-assistant.tsx`, `tests/agent/*`.

- [ ] Tests: "tengo un restaurante" → `{ code: "city", id: "restaurante" }`; "I run a small shop" → tienda; "¿cuánto cuesta un restaurante?" without ownership → no city action.
- [ ] HUD: pins follow `cityScreen`, chips, panel (rows: label · price · Lo quiero → WhatsApp brief · Ver ficha), Escape and focus return, progress n/5, celebration with diagnosis CTA, ball kick, goal toast, drone → `PAGE_EVENTS.assistant`, `#ciudad-<id>` deep link.
- [ ] Static fallback: poster images `public/images/ciudad-desktop.jpg`, `public/images/ciudad-mobile.jpg` captured from the real render.

### Task 6: Polish, verification and docs

- [ ] Motion pass (emil-design-eng), design review (impeccable), tier counts.
- [ ] `npm test`, `npm run typecheck`, `npm run lint`, clean build; Playwright at 1440 × 900 and 390 × 844: city draws, pins open panels, prices match, WhatsApp link carries the brief, static tier works, 0 console errors, 0 CSP violations, no overflow.
- [ ] Update `CLAUDE.md`, `DESIGN.md`, `README.md`; local commit (no push).
