# Experiencia referente — design

Owner request (2026-12-02): take the portfolio to a new level so IA-ZR reads as a reference in technology and innovation; more interaction, less text ("todo entra por los ojos, pero siempre con interacción"). The owner handed over the direction; work happens on `feat/experiencia-referente` and is reviewed before merging.

## What we have

The home already leads with the living MiPyme city, five studio demos, a unit matrix, projects, an interactive method, packages, the founder and the FAQ. What is missing is the feel of a product built by a tech firm: pages change abruptly, the pointer gets no response beyond hovers, sections reveal in one flat way, AI shows only as a floating button, the 190-service catalogue is a wall of cards, and nothing speaks to machines even though IA-ZR sells AI.

## References studied (live, 2026-12-02)

- **Cuberto**: services as a stack that expands into a media card on hover; few words, big media; a pointer that answers.
- **Lusion**: award-level 3D behind a long preloader (still loading after 20 s here). Anti-reference: IA-ZR shows content at once and lets 3D arrive progressively.
- **basement.studio**: an immersive 3D hero and a "HUMAN / MACHINE" switch that renders the site for AI. The most on-brand idea for an AI firm.

## Direction: the site is the demo

1. **Motion layer (site-wide).** Each page enters smoothly (opacity and a short rise, 280 ms) and a thin progress bar runs during navigation. On a fine pointer, interactive media show a label bubble near the cursor ("Ver", "Abrir", "Arrastrar"), and primary buttons pull magnetically a few pixels. Section titles reveal word by word when they enter the viewport. Reduced motion and touch screens get none of the movement.
2. **AI search in the hero.** "¿Qué quieres lograr?" Typing lights up, in the 3D city, the businesses whose solutions match, and lists up to five results with their "desde" price. Enter opens the best business, or a service sheet; the last row hands the question to the assistant, prefilled. Quick-suggestion chips sit under the input. Matching is local and instant (accent-folded tokens, synonyms of common needs), with no API call.
3. **Diagnóstico express.** The closing CTA becomes six swipeable cards ("¿Tus clientes te escriben por WhatsApp?"…). Swipe right for yes and left for no; buttons and arrow keys do the same. The result is "Tu ruta digital": the three solutions that close the visitor's gaps, with real prices, an orientative digital-maturity ring, and WhatsApp prefilled with the answers.
4. **Service map.** At the top of `/servicios`, a constellation: the IA-ZR core, nine unit nodes and their services as satellites. Objective chips ("Vender más", "Ahorrar tiempo", "Decidir con datos", "Proteger mi información", "Conseguir financiación", "Formar a mi equipo") light up the nodes that serve them. Hovering a unit opens its arc; a service goes to its sheet. On phones, tapping a unit lists its services below the map.
5. **Human / machine mode.** `/llms.txt` describes the firm, its units, key services with prices and its channels, for AI agents. A footer switch, "Humano · Máquina", opens that text in a terminal-styled panel.

## Constraints

Palette 60-30-10 (marfil, piano, turquesa only as digital and active), never violet, no bloom or neon, no sound, no invented figures or clients. On-demand code goes through `importWithRetry` and `ChunkBoundary`, with no catalogue imports in client files. Copy lives in `site-copy`, with es and en in parity. Any API route uses Zod and a rate limit. The first screen must not get heavier: new client code loads after the hero text or on interaction.

## Non-goals

A preloader, a custom cursor that hides the native one, sound, client logos or testimonials, rewriting the content of inner pages.

## Order of work

Motion layer, then the hero search, the diagnostic, the service map and the machine mode. Each one is committed and verified on its own; the branch is reviewed in a Vercel preview before merging.
