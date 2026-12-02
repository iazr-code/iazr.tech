# IA-ZR · iazr.tech

**IA-ZR — Soluciones Digitales Inteligentes** is a consulting firm for engineering, artificial
intelligence, data, security and management. It serves companies, public bodies and professionals
in Colombia, the US and Latin America, from strategy to implementation. Founder and director:
Iván Andrés Zúñiga Romo.

This repository is the firm's bilingual site (`/es`, `/en`): nine business units, a typed catalogue
of 190 services with published reference prices, a filterable portfolio, the IAZR Innovation Lab and
a sales assistant grounded in the catalogue.

## Business structure

| Code | Business unit |
| --- | --- |
| U01 | Inteligencia Artificial y Automatización Inteligente |
| U02 | Desarrollo de Software y Soluciones Digitales |
| U03 | Analítica de Datos e Inteligencia de Negocios |
| U04 | Ciberseguridad y Seguridad de la Información |
| U05 | Infraestructura, Computación en la Nube e IoT |
| U06 | Presencia Digital y Crecimiento |
| U07 | Consultoría Empresarial y Transformación Organizacional |
| U08 | Formulación, Dirección y Gestión de Proyectos |
| U09 | Formación, Mentorías y Acompañamiento Académico |

- **Catalogue:** 190 service sheets (25 by custom quote), each with scope, deliverables, inclusions, exclusions, cost variables, third-party costs, estimated time, payment terms and FAQ.
- **Pricing:** 41 reference lines, 5 monthly plans and 4 packages in COP, with a site-wide COP/USD switch (`NEXT_PUBLIC_USD_COP_RATE`). Every price is a "desde" value with the standard note.
- **Commercial models:** A · IA-ZR Control (implementation + monthly plan) · B · projects and services to measure · C · recurring plans.
- **Portfolio:** 9 real projects in production and 19 labelled reference cases (17 demonstrative, 2 working prototypes) with SVG covers.

Data lives in `lib/data/` (`units.ts`, `servicesCatalog.ts`, `pricingCatalog.ts`, `projectsCatalog.ts`, `content.ts`); `lib/data/views.ts` builds the light views client components receive.

## Routes

| Route | Content |
| --- | --- |
| `/[locale]` | Home, visual first: the living MiPyme city in the hero (tap a tienda, restaurante, clínica, taller or oficina and watch three IA-ZR solutions transform it, each with its "desde" price and a WhatsApp button) with the "¿Qué quieres lograr?" search that lights the matching businesses, the live studio (3D NFC card, IA-ZR Control agent, security radar, BI dashboard, quick quote), the nine-unit matrix with quick view, projects with quick view, the interactive method, packages, founder with certifications, the express check (six swipeable cards that end in a priced digital route), FAQ and the diagnosis CTA |
| `/[locale]/servicios`, `/servicios/[unidad]`, `/servicios/[unidad]/[slug]` | The service map (core, nine units, 190 services, six objectives) over the searchable catalogue, the nine unit pages and the 190 service sheets |
| `/llms.txt` | The firm for AI agents (llmstxt.org), built from the catalogues at build time; the footer's "Humano · Máquina" switch shows it |
| `/[locale]/search-index` | Static JSON index for the hero search (city solutions, service sheets, studio demos) |
| `/[locale]/soluciones`, `/soluciones/iazr-control` | Solutions by client type; the flagship product with plans, requirements and the portal architecture |
| `/[locale]/proyectos`, `/proyectos/[slug]` | Filterable portfolio (unit, sector, real or reference) with the WebGL viewer of the real projects; one sheet per case |
| `/[locale]/tarifario` | Packages, monthly plans and the 41-line price list |
| `/[locale]/lab` | IAZR Innovation Lab (11 modules) |
| `/[locale]/sectores`, `/nosotros`, `/metodologia`, `/fundador`, `/faq`, `/contacto`, `/diagnostico` | Sectors, the firm, method, founder (14 blocks), FAQ, channels and the diagnosis form |
| `/api/chat`, `/api/chat/model` | Sales assistant (Groq, streamed) and the active model |
| `/api/security-check` | Public security-header check, anti-SSRF |
| `/api/sandbox`, `/api/health` | Architecture sandbox and measured latency |
| `/api/csp-report` | Receives Content-Security-Policy violation reports (legacy and Reporting API), logs one line each |

`/[locale]/about` redirects to `/fundador` and `/[locale]/recursos` to `/lab`. The build prerenders 499 static pages.

## IAZR Lab

| Module | Status shown | How it works |
| --- | --- | --- |
| Solution advisor | Working demo | Six questions, a deterministic score per unit, reasons and services within budget |
| Quote builder | Working demo | Categories → price-list lines → preliminary range in COP/USD; PDF, WhatsApp or the diagnosis form |
| Security posture checker | Working demo | `POST /api/security-check`: public headers only, 0-100 radial score, per-header advice |
| Smart NFC 3D viewer | Available product | R3F card with four reference finishes and a name/company preview, QR on the back |
| ROI simulator | Simulation | Visible assumptions, 12-month chart, PDF proposal, follows the COP/USD switch |
| Architecture sandbox | Working demo | A sample contact through ingest → AI → orchestration → reports with measured timings |
| IA-ZR Control CRM flow | Simulation | The four-step customer journey |
| Executive BI dashboard | Simulation | Fictional sample data, filters, KPI tiles, two charts and a table view |
| Camera vision scanner | Working demo | `getUserMedia` analysis in the browser; nothing is uploaded |
| Passkey sign-in | Working demo | A real WebAuthn ceremony on the device (local), plus the client-portal architecture (concept) |
| Business assessments | Working demo | Digital maturity, AI readiness, basic security and analytics, scored 0-100 with advice |

The floating assistant (every page) answers from the catalogue and can take the visitor to the ROI calculator, the quote builder, a project sheet, the scanner, the passkey demo or, when they say what business they have ("tengo un restaurante"), to that business in the hero city. `Ctrl+K` / `⌘K` opens the command palette.

## Stack

Next.js 15.5 (App Router, SSG per locale) · React 19 · Tailwind CSS v4 (tokens in `app/globals.css`) · three / @react-three/fiber · Vercel AI SDK + Groq · Zod · Resend · PostHog · Vitest · ESLint · TypeScript strict. No `src/` directory.

```
app/            routes, API routes, server actions, sitemap, robots, manifest, OG images
components/     site (blocks, catalogue, showcase, pricing, forms), lab, home, hud, chat, roi, world (WebGL)…
lib/            data catalogues and views, i18n, ai prompt, agent actions, lab logic, security, seo, pdf
public/         images (founder, project covers), icons, project screenshots, textures, sw.js
scripts/        patch-next-dev-manifest (postinstall), build-icons, build-textures, build-project-covers
tests/          Vitest suites
```

## Run it

```bash
npm install          # also patches Next's dev manifest write (postinstall)
cp .env.example .env.local
npm run dev          # http://localhost:3000 → /es or /en
```

| Script | Does |
| --- | --- |
| `npm run dev` / `build` / `start` | Development, production build, production server |
| `npm test` | Unit tests (Vitest) |
| `npm run lint` · `npm run typecheck` | ESLint · TypeScript |
| `node scripts/build-icons.mjs` | Re-renders favicon, Apple and PWA icons from `app/icon.svg` |
| `node scripts/build-project-covers.mjs` | Rewrites the 19 reference-case SVG covers |

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical origin (`https://iazr-tech.vercel.app`, later `https://iazr.tech`). Only the origin is used. If unset, Vercel's production domain is used |
| `NEXT_PUBLIC_USD_COP_RATE` | No | COP per USD for the currency switch (default 4000) |
| `GROQ_API_KEY`, `GROQ_MODEL` | For the live assistant | Without the key the assistant answers in demo mode with the human channels; default model `openai/gpt-oss-20b` |
| `RESEND_API_KEY`, `RESEND_FROM` | For email delivery | Without them the diagnosis form says it was not sent and offers WhatsApp with the brief |
| `NEXT_PUBLIC_BOOKING_URL` | No | External https Cal.com / Calendly link; empty or same-origin values show email and WhatsApp |
| `NEXT_PUBLIC_CHECKOUT_CARD_URL`, `…_PSE_URL`, `…_CRYPTO_URL` | No | https payment links; without them each option opens WhatsApp. No card data passes through the site |
| `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`, `POSTHOG_KEY`, `POSTHOG_HOST` | No | Analytics; the host also feeds the CSP |
| `GOOGLE_SITE_VERIFICATION` | No | Search Console "HTML tag" token |

## Deploy (Vercel)

1. Import the repository in Vercel (framework preset: Next.js).
2. Add the variables above under *Settings → Environment Variables* (`NEXT_PUBLIC_*` values are inlined at build time: redeploy after changing them).
3. Point `iazr.tech` to the project under *Settings → Domains*, then set `NEXT_PUBLIC_SITE_URL=https://iazr.tech`.
4. Every push to `main` deploys; other branches get preview URLs.

## Security

- Headers (`next.config.ts`): Content-Security-Policy (self plus the PostHog and booking origins in use; `'unsafe-inline'` scripts remain because static pages cannot carry nonces) reporting to `/api/csp-report`, Strict-Transport-Security, Cross-Origin-Opener-Policy, Cross-Origin-Resource-Policy (same-origin; cross-origin for public images and share cards), Access-Control-Allow-Origin set to the site origin, X-Frame-Options, X-Content-Type-Options, Referrer-Policy and a Permissions-Policy that allows camera and microphone for this origin only (passkeys need no entry: their default is self).
- Zod validation and per-IP rate limits: `/api/chat` 20 / 10 min · `/api/sandbox` 30 / 10 min · `/api/security-check` 10 / 10 min · `/api/csp-report` 30 / 10 min (16 KB cap) · diagnosis form 20 attempts and 3 valid submissions / 10 min, plus a honeypot. The store is in memory per instance (best effort on serverless).
- `/api/security-check` accepts public http(s) targets on ports 80/443 only, requires every DNS answer to be public, pins the socket to the validated address, revalidates each redirect (max 3), reads headers only and times out after 6 s.
- Keys and credentials live only in server environment variables.

## SEO and GEO

Per-locale metadata with canonical and `hreflang` (`es`, `en`, `x-default`), generated share images, `sitemap.xml` (482 URLs: every route in both languages), `robots.txt`, and JSON-LD: Organization, ProfessionalService with the nine-unit OfferCatalog, Person (founder, 15 certifications), WebSite, BreadcrumbList on inner pages, Service and Offer on each sheet, OfferCatalog on `/servicios` and `/tarifario`, FAQPage on the home and `/faq`. `/llms.txt` gives AI agents the units, key services with their prices, plans, packages, real projects and channels in plain Markdown.

## Notes for contributors

Project rules live in `CLAUDE.md`, product context in `PRODUCT.md`, the design system in `DESIGN.md`.
Never invent figures, clients, reviews or partners. Never use violet.
