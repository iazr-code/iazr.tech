# IA-ZR (iazr.tech) — project context

## Brand
- Trade name: **IA-ZR — Soluciones Digitales Inteligentes (iazr.tech)**: a consulting firm for engineering, AI, data, security and management, serving companies, public bodies and professionals in Colombia, the US and LATAM.
- Founder and director: Iván Andrés Zúñiga Romo. Systems and Telecommunications Engineer; MBA with honours; Specialist in Senior Management; Specialization in AI at UNIR in progress.
- Channels: Instagram @iazr.tech · LinkedIn /in/iazr96 · GitHub /andreszuniga96 · WhatsApp +57 322 913 2643 · iazr.code@gmail.com.
- Voice: the firm speaks as "we" (IA-ZR); the founder page speaks about Iván. Partners are described by specialty, never named until the owner confirms them.

## Business structure (single source of truth in `lib/data/*`)
- `units.ts`: nine business units, U01–U09 (AI & automation, software, data & BI, cybersecurity, cloud/infrastructure/IoT, digital presence, business consulting, project formulation, training & mentoring), each with a scope note.
- `servicesCatalog.ts`: 190 typed service sheets (`ServiceSheet`, id `unit/slug`), every price taken from the price list; 25 are a custom quote.
- `pricingCatalog.ts`: 41 tariff lines, 5 monthly plans, 4 packages. COP by default; USD through `NEXT_PUBLIC_USD_COP_RATE` (default 4000). Prices are "desde" values with the standard note; never invent a price.
- `projectsCatalog.ts`: the 9 real projects (`projects.ts`, status "En producción") plus 17 "Caso demostrativo" and 2 "Prototipo funcional", with SVG covers from `scripts/build-project-covers.mjs`. Only real projects show results; reference cases say "Impacto esperado".
- `content.ts`: client paths, five-phase method, sectors, FAQ, IA-ZR Control, Lab modules, commercial models A/B/C, capabilities, work principles, partners note.
- `city.ts`: the hero city's five MiPymes (tienda, restaurante, clinica, taller, oficina), three solutions each, every one pointing at a real service sheet (its price comes from there) and naming its 3D effect. Together they cover all nine units. The landing line is 500.000 COP, as the owner set for MiPymes.
- `views.ts`: light, localised views for client components (`cityView` prices and links each city solution). Never import the catalogues into a `"use client"` file.
- UI copy: `lib/i18n/site-copy.ts` (Spanish defines the shape, English must match; tested). The older dictionaries (`lib/i18n/dictionaries/*`) still feed the chat, ROI, flow, palette, portal and footer.
- Commercial models: **A** IA-ZR Control (implementation + monthly plan) · **B** projects and services to measure (per project, hour or unit, after a diagnosis) · **C** recurring plans.

## Design rules
- Palette 60-30-10: Marfil Antiguo #EEE3CC (60%: grounds), Negro Piano #151515 (30%: text, structure, dark bands), Turquesa Surf #00C2B5 (10%: primary CTA fill with piano text, active states, chart highlights, focus on dark grounds). Accent **text** on light grounds is #005C56 (6.19:1 on marfil); the brief's #00857C is 3.55:1 and fails AA. Never set turquoise text on marfil (1.76:1). Never use violet.
- Every section names its own ground (`.g-ivory`, `.g-white`, `.g-sand`, `.g-poster` light; `.g-night`, `.g-engine`, `.g-slate`, `.g-cobalt`, `.g-deep` dark, all mapped onto the marfil/piano tokens in `app/globals.css`) and no two adjacent sections share one. Home order (visual first): hero night with the living MiPyme city (tap a business, watch it transform; pins, chips, panel with "desde" prices and WhatsApp) → live studio engine (5 demos: NFC 3D, IA-ZR Control agent, security radar, BI, quick quote) → nine-unit matrix ivory → projects white (quick view) → interactive method ivory → packages night → founder poster (certifications ribbon) → FAQ (5) + diagnosis CTA white → footer deep.
- Home copy quotas: section titles of 6–9 words, leads of at most 22 words, unit lines of at most 14 words (tested). Depth lives on the unit, service and project sheets.
- WebGL: one fixed canvas behind `main`, drawn only inside `[data-world-frame]`. The hero section is its own frame (`data-world-clear="#151515"`); inside it, `[data-world-frame="city"]` is drawn through a frame portal (`lib/world/frame-portals.ts`: its own scene and camera, viewport = the whole frame, scissor = the visible part, Neutral tone mapping). A section that holds a frame stays transparent: any opaque ancestor hides the canvas. Only the hero city and the cases viewer on `/proyectos` get the world; the Lab NFC viewer is its own small R3F canvas. No neon, no bloom.
- The city (`components/world/scenes/city/*`) is a maqueta: marfil buildings, piano table, graphite details; turquoise means "digital" only (windows of a transformed business, solution effects, the drone). The static city is one merged mesh with a static shadow map (refresh it with `gl.shadowMap.needsUpdate = true` when geometry changes). Pins are DOM buttons placed from `cityScreen` every frame (no re-render); chips are the accessible controls. Without WebGL the poster (`public/images/ciudad-*.jpg`, rendered from the live scene) shows and the chips still work; re-render it after a visual change.
- Honest demos: every Lab module shows its status (Demostración funcional, Simulación, Producto disponible, Desarrollo conceptual, Caso implementado). The client portal is documented as architecture only. Payments go to `NEXT_PUBLIC_CHECKOUT_*` links or WhatsApp; never card fields on the site.
- Never invent figures, reviews, clients or partners. Verified metrics exist only for Zolaris.
- No ambient sound. Voice exists only inside the assistant (dictation and spoken replies), started by the visitor.
- Web workflow: Impeccable → Taste art direction → emil-design-eng → Impeccable audit → browser at 1440x900 and 390x844 with 0 console errors.

## Code conventions
- No `src/` directory: `app/`, `components/`, `lib/`, `tests/` sit at the root.
- React Compiler convention: no manual `useMemo`/`useCallback` (the compiler is not enabled on Next 15.5; keep code ready for it).
- Every API route and server action validates with Zod and applies a per-IP rate limit (`lib/security/rate-limit.ts`). Secrets live only in server env vars; `NEXT_PUBLIC_*` values are public by design.
- Security headers (`next.config.ts`, tested in `tests/security/next-headers.test.ts`): the CSP reports to `/api/csp-report` (legacy `report-uri` and `report-to` through `Reporting-Endpoints`; the route logs one line per violation, query strings stripped). `Cross-Origin-Resource-Policy: same-origin`, `cross-origin` for public images and share cards; `Access-Control-Allow-Origin` answers with the site origin instead of Vercel's wildcard; Permissions-Policy leaves out `publickey-credentials-*` (their default is already self). Changes reach production only when the branch is deployed.
- `/api/security-check` is anti-SSRF (`lib/security/headers-check.ts`): public http(s) on 80/443 only, every DNS answer public, socket pinned to the validated address, redirects revalidated, headers only.
- Forms on `useActionState` return the submitted values on error, because React 19 resets the form after the action; a mounted `<select>` ignores a new `defaultValue`, so `diagnosis-form.tsx` puts selects back in an effect.
- Code loaded on demand never throws during render: load it with `importWithRetry` (`lib/lazy.ts`) and wrap the widget in `ChunkBoundary` (`components/site/chunk-boundary.tsx`) with a fallback (`ReloadNotice` or the assistant's own panel). A tab left open across a new build or deployment requests chunks that no longer exist (ChunkLoadError); without a boundary the root layout crashes with "Application error". `app/global-error.tsx` is the branded last resort.
- The CSP has no `'unsafe-eval'`. Zod 4 probes `new Function` when it builds its first object schema, so a client module that pulls in Zod imports `@/lib/zod-browser` first (today `terminal-chat.tsx`, through the AI SDK); otherwise opening it fires a `securitypolicyviolation`.
- Never rebuild `.next` under a running `next start`: stop the server first. Bump `VERSION` in `public/sw.js` whenever cached assets change meaning (icons, palette).
- Images that must never show a broken icon use `SafeImage` (designed fallback); social and contact glyphs are inline SVG (`SocialTile`), never `<img>`.
- Edit files with the Edit tool rather than shell heredocs: scripts mangle `\n` escapes and accented text, and `lib/i18n/dictionaries/es.ts` contains non-breaking spaces (for example in "EE. UU.").

## Tech notes
- `npm run dev` relies on `scripts/patch-next-dev-manifest.mjs` (postinstall). It makes Next 15.5's dev prerender-manifest write atomic. Without it, concurrent first requests to `/[locale]` return 500 with `SyntaxError: Unexpected end of JSON input`.
- Do not write destructuring assignments to object members (`[s.a, s.b] = f()`): the production SWC minifier folded them to `[0,0]=` and broke the page bundle. Assign each member explicitly.
- The service worker (`public/sw.js`) registers only in production builds; icons are rendered from `app/icon.svg` by `node scripts/build-icons.mjs`; reference-case covers by `node scripts/build-project-covers.mjs`.
- `siteConfig.url` keeps only the origin of `NEXT_PUBLIC_SITE_URL` (a path such as `/es` doubled the locale in every canonical URL). A `NEXT_PUBLIC_BOOKING_URL` on the site's own origin is rejected and the booking drawer falls back to email and WhatsApp.
- A parallel build can use `NEXT_DIST_DIR` (for example `.next-verify`); Next then adds that folder to `tsconfig.json`, so restore it with `git checkout tsconfig.json`.
- `THREE.Clock` deprecation warnings in the console come from @react-three/fiber with three r185, not from project code.
