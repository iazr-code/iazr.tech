import { siteConfig } from "@/lib/data/site";
import { units } from "@/lib/data/units";
import { services } from "@/lib/data/servicesCatalog";
import { commercialPackages, formatPrice, pricingNote, pricingUnitLabel, recurringPlans, unitStartingPrice } from "@/lib/data/pricingCatalog";
import { commercialModels, unitHighlights } from "@/lib/data/content";
import { featuredProjects } from "@/lib/data/projects";
import type { ServiceSheet } from "@/lib/types/iazr";

/**
 * /llms.txt (llmstxt.org): the firm described for AI agents and assistants,
 * in plain Markdown. Every price, unit, plan, project and channel comes from
 * the catalogues; only the framing sentences are written here. The footer's
 * "Humano · Máquina" switch shows this same text.
 */

const cop = (n: number) => formatPrice(n, "COP", "es");

/** "desde $ 4.200.000 COP por proyecto", or the custom-quote label. */
export function servicePrice(s: ServiceSheet): string {
  if (s.tariffId === null) return pricingUnitLabel["Cotización personalizada"].es.toLowerCase();
  return `desde ${cop(s.startingPriceCop)} ${pricingUnitLabel[s.pricingUnit].es.toLowerCase()}`;
}

export function buildLlmsTxt(base: string = siteConfig.url): string {
  const es = `${base}/es`;
  const byId = (id: string) => services.find((s) => s.id === id);
  const lines: string[] = [];
  const add = (...l: string[]) => lines.push(...l);

  add(
    "# IA-ZR — Soluciones Digitales Inteligentes",
    "",
    `> Firma de ingeniería, inteligencia artificial, datos, ciberseguridad y gestión para MiPymes, empresas, entidades públicas y profesionales en Colombia, Estados Unidos y Latinoamérica. Sitio: ${base}`,
    "",
    "English: IA-ZR is an engineering, AI, data, security and management consultancy for small businesses, companies, public bodies and professionals in Colombia, the US and Latin America. The site is bilingual (/es and /en); prices are in Colombian pesos (COP) and shown as starting values.",
    "",
    "Fundador y director: Iván Andrés Zúñiga Romo, ingeniero de Sistemas y Telecomunicaciones, MBA y especialista en Alta Gerencia. La firma habla en plural (IA-ZR) y suma aliados especializados por proyecto.",
    "",
    "## Unidades de negocio",
    "",
  );
  for (const u of units) {
    const from = unitStartingPrice(u.id);
    add(`- [${u.code} · ${u.name.es}](${es}/servicios/${u.slug}): ${u.summary.es}${from ? ` Desde ${cop(from.fromCop)}.` : ""}`);
  }

  add("", "## Servicios clave", "");
  for (const u of units) {
    for (const id of unitHighlights[u.id].featured) {
      const s = byId(id);
      if (s) add(`- [${s.name.es}](${es}/servicios/${s.id}) (${u.code}): ${servicePrice(s)}. ${s.shortDescription.es}`);
    }
  }
  add("", `Catálogo completo: ${services.length} servicios en ${es}/servicios`);

  add("", "## Planes mensuales", "");
  for (const p of recurringPlans) add(`- ${p.name.es}: desde ${cop(p.fromCop)} por mes. Incluye: ${p.includes.es.join("; ")}.`);

  add("", "## Paquetes", "");
  for (const p of commercialPackages) add(`- ${p.name}: ${p.customQuote ? "cotización personalizada" : `desde ${cop(p.fromCop)}`}. ${p.focus.es}`);

  add("", "## Modalidades de contratación", "");
  for (const m of commercialModels) add(`- ${m.id}. ${m.title.es} (${m.charge.es}): ${m.body.es}`);
  add("", `Nota de precios: ${pricingNote.es}`);

  add("", "## Proyectos en producción", "");
  for (const p of featuredProjects) add(`- [${p.name}](${es}/proyectos/${p.id}): ${p.description.es}`);

  add(
    "",
    "## Contacto",
    "",
    `- WhatsApp: ${siteConfig.socials.whatsapp} (${siteConfig.author.whatsappDisplay})`,
    `- Correo: ${siteConfig.author.email}`,
    `- LinkedIn: ${siteConfig.socials.linkedin}`,
    `- Instagram: ${siteConfig.socials.instagram}`,
    `- GitHub: ${siteConfig.socials.github}`,
    `- Solicitar diagnóstico: ${es}/diagnostico`,
    "",
    "## Optional",
    "",
    `- [Tarifario completo](${es}/tarifario)`,
    `- [Metodología en cinco fases](${es}/metodologia)`,
    `- [Preguntas frecuentes](${es}/faq)`,
    `- [IA-ZR Control](${es}/soluciones/iazr-control)`,
    `- [English site](${base}/en)`,
    "",
  );
  return lines.join("\n");
}
