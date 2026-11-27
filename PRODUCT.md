# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The site moved from a two-track agency portfolio to a consulting firm with nine business units. It serves four kinds of client, each with its own path (`/soluciones#…`):

- **SMEs and entrepreneurs**: serve faster, sell on WhatsApp, show up on Google and organise operations without an IT department. Natural entry: IA-ZR Control or the "Negocio Inteligente" package.
- **Mid-size and large companies**: integrate systems, automate processes, centralise data and govern security and transformation.
- **Public bodies and municipalities**: MGA project formulation, development plans, STI projects, institutional portals and management analytics.
- **Professionals and students**: professional presence, technical mentoring and methodological guidance that respects academic authorship.

Secondary audience: anyone checking the founder's background (`/fundador`, CV and 15 verifiable certifications).

## Product Purpose

IA-ZR — Soluciones Digitales Inteligentes designs digital solutions, integrates artificial intelligence and optimises processes for companies, institutions and professionals, from strategy to implementation.

The site has one job: help each visitor find the unit and service that fits, show the published reference price, and turn the visit into a diagnosis request (`/diagnostico`), a quote from the Lab or a WhatsApp conversation.

## Positioning

- One firm for strategy, technology, data, security, project formulation and training, led personally by the founder with specialised partners per project.
- Published reference prices ("desde"), with scope, exclusions, cost variables and third-party costs on every service sheet. The final value is confirmed in a written proposal after the diagnosis.
- Proof first: nine real projects in production, and tools that run in the browser (the IAZR Lab), each labelled with what it really is.

## Operating Context

- **Nine business units** (`lib/data/units.ts`): U01 Inteligencia Artificial y Automatización Inteligente · U02 Desarrollo de Software y Soluciones Digitales · U03 Analítica de Datos e Inteligencia de Negocios · U04 Ciberseguridad y Seguridad de la Información · U05 Infraestructura, Computación en la Nube e IoT · U06 Presencia Digital y Crecimiento · U07 Consultoría Empresarial y Transformación Organizacional · U08 Formulación, Dirección y Gestión de Proyectos · U09 Formación, Mentorías y Acompañamiento Académico.
- **Catalogue**: 190 service sheets (25 by custom quote), each with problem, approach, benefits, outcomes, ideal client, use cases, scope, deliverables, inclusions, exclusions, cost variables, third-party costs, estimated time, payment terms and FAQ.
- **Commercial models**:
  - **A · IA-ZR Control** (product): Control Esencial, Control Pro and Control Negocio Inteligente, each an initial implementation plus a monthly plan. Modules: WhatsApp AI agent, booking and reminders, CRM and lead capture, sales automation, NFC cards and stands with dynamic QR, Google reviews and integrations.
  - **B · Projects and services to measure**: per project, per hour or per unit, quoted after a diagnosis.
  - **C · Recurring plans**: Mantenimiento web (from COP 300,000/month), Soporte de automatizaciones (450,000), Administración de agentes IA (550,000), SEO y analítica (850,000), Acompañamiento tecnológico empresarial (1,200,000).
- **Packages**: IA-ZR Presencia Digital (from COP 1,900,000), IA-ZR Negocio Inteligente (4,900,000), IA-ZR Business Intelligence (2,800,000), IA-ZR Transformación 360 (custom quote).
- **Price list**: 41 reference lines in COP; a site-wide COP/USD switch converts at `NEXT_PUBLIC_USD_COP_RATE` (default 4000).
- **Method**: diagnosis → solution design → development and implementation → validation → support and improvement, each with a named deliverable.
- **IAZR Lab** (`/lab`), 11 modules: solution advisor, quote builder (PDF, WhatsApp, diagnosis hand-off), security posture checker (public headers only, 0-100 score), Smart NFC 3D viewer, ROI simulator, architecture sandbox, IA-ZR Control CRM flow, executive BI dashboard (sample data), camera vision scanner, passkey sign-in demo with the client-portal architecture, and four business assessments (digital maturity, AI readiness, basic security, data analytics).
- **Sales assistant**: a floating chat on every page, grounded in the catalogue (units, price list, plans, packages, IA-ZR Control, method, FAQ, plus the service sheets that match each question). It can take the visitor to the ROI calculator, the quote builder, a project sheet, the scanner or the passkey demo. Without a provider key it answers with a fixed summary and the human channels.
- **Channels**: WhatsApp +57 322 913 2643 · iazr.code@gmail.com · Instagram @iazr.tech · LinkedIn /in/iazr96 · GitHub /andreszuniga96.

## Capabilities and Constraints

- Next.js 15.5 App Router (SSG per locale, 496 prerendered pages), React 19, Tailwind v4, R3F world, Vercel AI SDK with Groq, Resend, PostHog. Deployed on Vercel.
- Spanish and English on every route (`/es`, `/en`); English is the fallback and Spanish is chosen from Accept-Language.
- Team: the founder plus specialised partners per project, coordinated by him. Never present a large permanent team.
- **Needs the owner's validation**: the USD rate (4000), payment terms, duration tiers, the quote builder's ×1.5 upper factor, the composition of the three IA-ZR Control plans, and the partners named in proposals.
- **Needs legal review**: the consent text of the diagnosis form (Ley 1581 de 2012) and the privacy wording.
- **Needs credentials**: `GROQ_API_KEY` (live assistant), `RESEND_API_KEY` (diagnosis delivered by email), a real `NEXT_PUBLIC_BOOKING_URL`, `NEXT_PUBLIC_CHECKOUT_*` links.
- **Not built**: the client portal is a documented architecture (passkeys, PostgreSQL with RLS, roles, audit log, roadmap); no portal views with simulated data are shown.

## Brand Commitments

- Trade name: **IA-ZR — Soluciones Digitales Inteligentes (iazr.tech)**.
- Founder and director: Iván Andrés Zúñiga Romo, Systems and Telecommunications Engineer; MBA with honours; Specialist in Senior Management; Specialization in AI (UNIR) in progress.
- Voice: corporate, clear and first person plural. The founder page speaks about Iván.

## Evidence on Hand

- **9 real projects in production** (`lib/data/projects.ts`, classified in `projectsCatalog.ts` by unit and sector): Zolaris Ingeniería, La Campana, Dozurcol Pasto, Emssanar EPS, SST MedSys, Paisajes Sonoros, Panini 2026, Portafolio SST (Sandra Gómez), Método Sonora.
- **Zolaris Ingeniería (verified metrics)**: over 80% less time to first response with the WhatsApp AI assistant (24/7); 100% of operational traceability centralised in the custom CRM and HR platform; 99.9% uptime of the corporate site wired into n8n. No other project shows figures.
- **19 reference cases** (17 "Caso demostrativo", 2 "Prototipo funcional"), at least two per unit together with the real projects. They are labelled on every card and sheet, state an expected impact, and never claim a client.
- **Founder**: 7+ years of experience, 500+ people trained (Talento TECH, Universidad de Antioquia), 15 international certifications (`lib/data/experience.ts` drives every count), executive diplomas, downloadable CV.
- **Absences**: no publishable testimonials or named partners. Never invent testimonials, clients, figures, reviews or partners.

## Product Principles

1. **Find your fit fast**: every visitor reaches their unit or client path within one click from the home.
2. **Price in the open**: every sheet shows its reference price, unit, inclusions, exclusions and third-party costs.
3. **Show it working**: real projects and live tools beat promises; each tool says whether it is a working demo, a simulation, a product or a concept.
4. **Verifiable truth**: every figure, client and credential comes from the record above.
5. **Every visit ends in a next step**: diagnosis, quote or WhatsApp.

## Accessibility & Inclusion

- WCAG 2.2 AA on every page; text pairs are verified per ground (`DESIGN.md`).
- Fully keyboard accessible, with visible focus (turquoise on dark grounds).
- `prefers-reduced-motion` stops entrance and loop animations and the NFC auto-rotation; the WebGL world shows its static fallback.
- No horizontal overflow from 360px; charts have a table view.
