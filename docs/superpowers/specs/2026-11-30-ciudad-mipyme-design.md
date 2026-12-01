# Ciudad MiPyme viva — design

Owner decision (2026-11-30): build approach A, then "full authority to keep programming until finished". This document records the design so later sessions build the same thing.

## Intent

IA-ZR is starting out and now prioritises Colombian MiPymes (micro, small and medium businesses) with competitive prices. The owner wants visitors to "see at once things they are not used to seeing", with less text, more movement and more interaction. The home hero becomes a living miniature city of five typical MiPymes. Tapping one transforms it before the visitor's eyes: three animated solutions, each with a "desde" price from the catalogue and a WhatsApp button. Success: an owner understands in seconds what IA-ZR can do for a business like theirs, sees it is within reach, and writes.

Reference studied: a walkable 3D developer portfolio (avatar, rooms, billboards, minigames). Kept: the 2D site stays primary, fast travel, playful details, an onboarding hint. Dropped: walking, a physics engine, text billboards, minigames unrelated to the offer, ~2 MB of JS and slow start on phones.

## Goals

- The first screen impresses without reading: the city moves on its own (people, motos, a drone, lights).
- 5 businesses × 3 solutions cover all nine business units; every price comes from the price list ("A la medida" for custom-quote services).
- Text per solution: a short label, a price chip and one "Lo quiero" button.
- Phones: tap only; the canvas never captures gestures, so page scroll always works.
- Keyboard and screen readers use DOM chips and the panel; the 3D pins are duplicates for pointer users.
- The city lights up as businesses are transformed (progress n/5); at 5/5 a short celebration and the diagnosis CTA.
- Playful details: a kickable ball on the barrio pitch, the agent drone (opens the assistant), a billboard cycling the nine real projects.
- The assistant can fly the visitor to a business ("tengo un restaurante").
- Static tier, no WebGL or a WebGL error show a poster of the city; chips and panel still work.

## Non-goals

Avatar walking; a physics engine; separate minigame zones; any sound; GLB/model downloads; repricing the catalogue (only the landing line the owner set, 500.000 COP); rewriting other home sections.

## Anti-goals

Looking like a copy of the reference; a slower hero on mobile; text-heavy panels; invented figures, clients or claims; neon, bloom, glass or violet; blocking scroll.

## Constraints

- Palette 60-30-10: Marfil #EEE3CC, Negro Piano #151515, Turquesa Surf #00C2B5; accent text on light grounds #005C56; never violet; no neon, no bloom; no ambient sound.
- WebGL: one fixed canvas behind `main`, drawn only inside `[data-world-frame]`. The city is a new frame, `data-world-frame="city"`, with its own scene and camera.
- Code loaded on demand uses `importWithRetry` and sits in a `ChunkBoundary`. Client components never import the catalogues; they get views from `lib/data/views.ts`.
- Only the nine real projects show as "En producción". Prices are "desde" values with the standard note.
- React Compiler convention (no manual `useMemo`/`useCallback`); never destructure-assign to object members.
- UI copy lives in `lib/i18n/site-copy.ts` (Spanish defines the shape, English matches).

## Approaches

| | Approach | Trade-off | Decision |
|---|---|---|---|
| A | Living MiPyme city in the hero; tap a business, watch it transform | Instant wow, shows instead of tells, speaks to the owner's own business, light on phones; most animation work | **Chosen** |
| B | Walkable world with an avatar, districts and minigames | Fun, but slow for busy owners, heavy on phones, closest to the reference | Rejected |
| C | Cinematic tour guided by the agent | Almost no text, but linear, depends on the live model, low replay value | Folded into A as the guide |

## Design

**Art direction: a maqueta on a dark table.** Marfil buildings and lots, a darker marfil street plate, the piano ground of the hero, graphite figurines. Turquoise means "digital" and nothing else: the lit windows of transformed businesses, solution effects and the drone. A key light plus a hemisphere light; soft real-time shadows on high and medium tiers (a shadow map refreshed only when the city changes), none on low. Neutral tone mapping keeps brand colours exact. Perspective camera, fov 30°, three-quarter view, slow idle drift; a damped fly-to per business.

**Layout.** A 30 × 30 plate, 3 × 3 blocks: taller · oficina · filler / tienda · IA-ZR plaza · clínica / pitch · restaurante · filler. The IA-ZR building carries the projects billboard and the drone pad. Filler blocks hold seeded buildings.

**Businesses and solutions** (service ids from `servicesCatalog`):

| Business | Solution | Service | Effect |
|---|---|---|---|
| Tienda | Página web | `desarrollo-software/landing-pages` | screen (web) |
| Tienda | En Google Maps | `presencia-digital-crecimiento/google-business-profile` | pin |
| Tienda | Ventas e inventario en un tablero | `analitica-datos-bi/tableros-operativos` | bars |
| Restaurante | Menú QR en las mesas | `cloud-infraestructura-iot/qr-dinamicos` | rings |
| Restaurante | Pedidos por WhatsApp con IA | `ia-automatizacion/agentes-ia-whatsapp` | bubbles |
| Restaurante | Reseñas y SEO local | `presencia-digital-crecimiento/seo-local` | pin (stars) |
| Clínica | Citas con chatbot | `ia-automatizacion/chatbots-inteligentes` | screen (calendar) |
| Clínica | Datos de pacientes protegidos | security unit: information security | shield |
| Clínica | Respaldos en la nube | `cloud-infraestructura-iot/respaldos` | pulses (cloud) |
| Taller | Sensores en las máquinas | `cloud-infraestructura-iot/iot-empresas` | rings (sensors) |
| Taller | Tablero de producción | `analitica-datos-bi/power-bi` | bars |
| Taller | Proyecto para financiación | `formulacion-gestion-proyectos/formulacion-proyectos` | growth |
| Oficina | Procesos automatizados con IA | `ia-automatizacion/automatizacion-procesos-ia` | pulses (flow) |
| Oficina | Equipo capacitado | `formacion-mentorias-academia/capacitacion-herramientas-digitales` | screen (class) |
| Oficina | Diagnóstico empresarial | `consultoria-empresarial/diagnostico-empresarial` | screen (board) |

**Interaction.** A DOM layer inside the city frame holds pins (projected every frame; `aria-hidden`, `tabIndex=-1`), the chips (the accessible controls) and the panel: a side card on desktop and a bottom sheet on phones, with three rows (label · price · Lo quiero), a back button and Escape. Opening a business flies the camera, animates the three solutions in with a stagger, lights its windows turquoise and marks it transformed. The ball pin kicks the ball; a goal shows a short toast. The drone pin opens the assistant. Deep link: `#ciudad-<id>`.

**Rendering.** The frame renderer gains per-frame portals (scene + camera registered by frame id). The city frame renders its portal with the viewport set to the full frame rect, the scissor set to its visible part, and Neutral tone mapping. The city scene loads only when a city frame is on the page.

**Agent.** A new action `{ code: "city", id }` is detected from an ownership phrase plus a business keyword. `runAction` opens the business on the home, or navigates to `/<locale>#ciudad-<id>`.

**Security headers (same delivery).** Remove `publickey-credentials-*` from Permissions-Policy (their default is already self). Add `Cross-Origin-Resource-Policy: same-origin`, with `cross-origin` for public images and share images. Set `Access-Control-Allow-Origin` to the site origin. Send CSP reports (`report-uri` and `report-to`) to `/api/csp-report`: Zod, per-IP limit, 16 KB cap, `204`, compact log line, query strings stripped.

## Left to the builder

Exact geometry and proportions, animation curves, per-tier counts, panel styling within the design system.
