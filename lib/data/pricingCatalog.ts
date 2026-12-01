import type { BusinessUnitId, CommercialPackage, CurrencyCode, RecurringPlan, TariffLine } from "@/lib/types/iazr";

/**
 * The single source of every price on the site: 41 reference tariff lines,
 * 5 monthly plans and 4 commercial packages, in COP. USD is derived with one
 * configurable rate. Values are orientative "from" prices: the final quote
 * follows a diagnosis of the actual scope.
 */

/**
 * COP per USD used for the USD view. Reference value pending commercial
 * confirmation; override it with NEXT_PUBLIC_USD_COP_RATE (no code change).
 */
export const USD_COP_RATE = (() => {
  const raw = Number(process.env.NEXT_PUBLIC_USD_COP_RATE);
  return Number.isFinite(raw) && raw > 100 ? raw : 4000;
})();

const U = (...ids: BusinessUnitId[]) => ids;

export const tariffLines: TariffLine[] = [
  { id: "diagnostico", service: { es: "Diagnóstico tecnológico o empresarial", en: "Technology or business diagnosis" }, fromCop: 850000, unit: "Por proyecto", unitIds: U("consultoria-empresarial", "ia-automatizacion", "desarrollo-software") },
  { id: "hoja-ruta", service: { es: "Hoja de ruta de transformación digital", en: "Digital transformation roadmap" }, fromCop: 1800000, unit: "Por proyecto", unitIds: U("consultoria-empresarial") },
  { id: "mapeo-procesos", service: { es: "Mapeo y optimización de procesos", en: "Process mapping and optimisation" }, fromCop: 1200000, unit: "Por proyecto", unitIds: U("consultoria-empresarial") },
  { id: "landing", service: { es: "Landing page", en: "Landing page" }, fromCop: 500000, unit: "Por proyecto", unitIds: U("desarrollo-software", "presencia-digital-crecimiento") },
  { id: "sitio-corporativo", service: { es: "Sitio web corporativo", en: "Corporate website" }, fromCop: 1800000, unit: "Por proyecto", unitIds: U("desarrollo-software") },
  { id: "catalogo-digital", service: { es: "Catálogo digital", en: "Digital catalogue" }, fromCop: 2400000, unit: "Por proyecto", unitIds: U("desarrollo-software") },
  { id: "tienda-virtual", service: { es: "Tienda virtual", en: "Online store" }, fromCop: 3800000, unit: "Por proyecto", unitIds: U("desarrollo-software") },
  { id: "portal-bd", service: { es: "Portal web con base de datos", en: "Web portal with a database" }, fromCop: 5500000, unit: "Por proyecto", unitIds: U("desarrollo-software") },
  { id: "modulo-software", service: { es: "Módulo de software empresarial", en: "Business software module" }, fromCop: 4500000, unit: "Por proyecto", unitIds: U("desarrollo-software") },
  { id: "crm-plataforma", service: { es: "CRM o plataforma personalizada", en: "CRM or custom platform" }, fromCop: 8000000, unit: "Por proyecto", unitIds: U("desarrollo-software") },
  { id: "mvp-saas", service: { es: "MVP SaaS", en: "SaaS MVP" }, fromCop: 14000000, unit: "Por proyecto", unitIds: U("desarrollo-software") },
  { id: "api-sencilla", service: { es: "Integración API sencilla", en: "Simple API integration" }, fromCop: 850000, unit: "Por proyecto", unitIds: U("desarrollo-software", "cloud-infraestructura-iot") },
  { id: "chatbot-basico", service: { es: "Chatbot básico", en: "Basic chatbot" }, fromCop: 1800000, unit: "Por proyecto", unitIds: U("ia-automatizacion") },
  { id: "agente-whatsapp", service: { es: "Agente IA con WhatsApp", en: "WhatsApp AI agent" }, fromCop: 4200000, unit: "Por proyecto", unitIds: U("ia-automatizacion") },
  { id: "asistente-rag", service: { es: "Asistente RAG", en: "RAG assistant" }, fromCop: 5500000, unit: "Por proyecto", unitIds: U("ia-automatizacion") },
  { id: "ia-avanzada", service: { es: "Solución avanzada de IA", en: "Advanced AI solution" }, fromCop: 7000000, unit: "Por proyecto", unitIds: U("ia-automatizacion") },
  { id: "automatizacion-sencilla", service: { es: "Automatización sencilla", en: "Simple automation" }, fromCop: 850000, unit: "Por proyecto", unitIds: U("ia-automatizacion") },
  { id: "integracion-sistemas", service: { es: "Integración de varios sistemas", en: "Multi-system integration" }, fromCop: 2000000, unit: "Por proyecto", unitIds: U("ia-automatizacion", "desarrollo-software") },
  { id: "automatizacion-avanzada", service: { es: "Automatización empresarial avanzada", en: "Advanced business automation" }, fromCop: 4500000, unit: "Por proyecto", unitIds: U("ia-automatizacion") },
  { id: "dashboard-powerbi", service: { es: "Dashboard Power BI", en: "Power BI dashboard" }, fromCop: 1500000, unit: "Por proyecto", unitIds: U("analitica-datos-bi") },
  { id: "tableros-ejecutivos", service: { es: "Tableros ejecutivos", en: "Executive dashboards" }, fromCop: 3000000, unit: "Por proyecto", unitIds: U("analitica-datos-bi") },
  { id: "etl", service: { es: "ETL y centralización de datos", en: "ETL and data centralisation" }, fromCop: 2500000, unit: "Por proyecto", unitIds: U("analitica-datos-bi") },
  { id: "data-warehouse", service: { es: "Data warehouse y analítica", en: "Data warehouse and analytics" }, fromCop: 4500000, unit: "Por proyecto", unitIds: U("analitica-datos-bi") },
  { id: "diag-ciber", service: { es: "Diagnóstico de ciberseguridad", en: "Cybersecurity assessment" }, fromCop: 1000000, unit: "Por proyecto", unitIds: U("ciberseguridad") },
  { id: "fortalecimiento", service: { es: "Fortalecimiento de seguridad", en: "Security hardening" }, fromCop: 1800000, unit: "Por proyecto", unitIds: U("ciberseguridad") },
  { id: "plan-riesgos", service: { es: "Plan de riesgos y controles", en: "Risk and controls plan" }, fromCop: 2500000, unit: "Por proyecto", unitIds: U("ciberseguridad") },
  { id: "respaldo", service: { es: "Respaldo y recuperación", en: "Backup and recovery" }, fromCop: 1500000, unit: "Por proyecto", unitIds: U("ciberseguridad", "cloud-infraestructura-iot") },
  { id: "despliegue-cloud", service: { es: "Despliegue cloud", en: "Cloud deployment" }, fromCop: 750000, unit: "Por proyecto", unitIds: U("cloud-infraestructura-iot") },
  { id: "migracion", service: { es: "Migración de infraestructura", en: "Infrastructure migration" }, fromCop: 2000000, unit: "Por proyecto", unitIds: U("cloud-infraestructura-iot") },
  { id: "tarjeta-nfc", service: { es: "Tarjeta NFC", en: "NFC card" }, fromCop: 45000, unit: "Por unidad", unitIds: U("cloud-infraestructura-iot") },
  { id: "kit-nfc-qr", service: { es: "Kit NFC/QR", en: "NFC/QR kit" }, fromCop: 220000, unit: "Por proyecto", unitIds: U("cloud-infraestructura-iot") },
  { id: "auditoria-seo", service: { es: "Auditoría SEO", en: "SEO audit" }, fromCop: 650000, unit: "Por proyecto", unitIds: U("presencia-digital-crecimiento") },
  { id: "cro", service: { es: "Optimización de conversiones", en: "Conversion optimisation" }, fromCop: 850000, unit: "Por proyecto", unitIds: U("presencia-digital-crecimiento") },
  { id: "plan-estrategico", service: { es: "Plan estratégico empresarial", en: "Business strategic plan" }, fromCop: 2500000, unit: "Por proyecto", unitIds: U("consultoria-empresarial") },
  { id: "mga", service: { es: "Formulación de proyectos MGA", en: "MGA project formulation" }, fromCop: 2200000, unit: "Por proyecto", unitIds: U("formulacion-gestion-proyectos") },
  { id: "ctei", service: { es: "Diseño de proyectos CTeI", en: "STI project design" }, fromCop: 3500000, unit: "Por proyecto", unitIds: U("formulacion-gestion-proyectos") },
  { id: "direccion-proyectos", service: { es: "Dirección y seguimiento de proyectos", en: "Project direction and monitoring" }, fromCop: 1800000, unit: "Por mes", unitIds: U("formulacion-gestion-proyectos") },
  { id: "mentoria-hora", service: { es: "Mentoría individual", en: "One-to-one mentoring" }, fromCop: 120000, unit: "Por hora", unitIds: U("formacion-mentorias-academia") },
  { id: "mentoria-5h", service: { es: "Paquete de mentoría de cinco horas", en: "Five-hour mentoring pack" }, fromCop: 500000, unit: "Por proyecto", unitIds: U("formacion-mentorias-academia") },
  { id: "taller-2h", service: { es: "Taller especializado de dos horas", en: "Two-hour specialised workshop" }, fromCop: 650000, unit: "Por proyecto", unitIds: U("formacion-mentorias-academia") },
  { id: "programa-capacitacion", service: { es: "Programa empresarial de capacitación", en: "Corporate training programme" }, fromCop: 1800000, unit: "Por proyecto", unitIds: U("formacion-mentorias-academia") },
];

export const recurringPlans: RecurringPlan[] = [
  {
    id: "mantenimiento-web",
    name: { es: "Mantenimiento web", en: "Website maintenance" },
    fromCop: 300000,
    unit: "Por mes",
    includes: {
      es: ["Actualizaciones y parches de seguridad", "Copias de seguridad y monitoreo de disponibilidad", "Ajustes menores de contenido"],
      en: ["Updates and security patches", "Backups and uptime monitoring", "Minor content changes"],
    },
  },
  {
    id: "soporte-automatizaciones",
    name: { es: "Soporte de automatizaciones", en: "Automation support" },
    fromCop: 450000,
    unit: "Por mes",
    includes: {
      es: ["Monitoreo de flujos (n8n, integraciones)", "Corrección de fallos", "Ajustes por cambios en las APIs"],
      en: ["Workflow monitoring (n8n, integrations)", "Fault fixing", "Adjustments when APIs change"],
    },
  },
  {
    id: "administracion-agentes",
    name: { es: "Administración de agentes IA", en: "AI agent administration" },
    fromCop: 550000,
    unit: "Por mes",
    includes: {
      es: ["Curaduría de la base de conocimiento", "Revisión de conversaciones y mejora de respuestas", "Control de consumo de tokens"],
      en: ["Knowledge-base curation", "Conversation review and answer tuning", "Token usage control"],
    },
  },
  {
    id: "seo-analitica",
    name: { es: "SEO y analítica", en: "SEO and analytics" },
    fromCop: 850000,
    unit: "Por mes",
    includes: {
      es: ["Seguimiento de posiciones y tráfico", "Mejoras técnicas y de contenido", "Informe mensual de indicadores"],
      en: ["Ranking and traffic tracking", "Technical and content improvements", "Monthly indicator report"],
    },
  },
  {
    id: "acompanamiento",
    name: { es: "Acompañamiento tecnológico empresarial", en: "Business technology partnership" },
    fromCop: 1200000,
    unit: "Por mes",
    includes: {
      es: ["Sesiones de dirección tecnológica", "Priorización del roadmap", "Revisión de proveedores y arquitectura"],
      en: ["Technology leadership sessions", "Roadmap prioritisation", "Vendor and architecture review"],
    },
  },
];

export const commercialPackages: CommercialPackage[] = [
  {
    id: "presencia-digital",
    name: "IA-ZR Presencia Digital",
    fromCop: 1900000,
    customQuote: false,
    focus: {
      es: "Sitio web corporativo optimizado, SEO base, canales de captación y analítica inicial.",
      en: "An optimised corporate website, baseline SEO, lead-capture channels and initial analytics.",
    },
    unitIds: ["desarrollo-software", "presencia-digital-crecimiento"],
  },
  {
    id: "negocio-inteligente",
    name: "IA-ZR Negocio Inteligente",
    fromCop: 4900000,
    customQuote: false,
    focus: {
      es: "Plataforma digital, agente de IA comercial en WhatsApp, automatización del flujo de leads y kit NFC/QR.",
      en: "A digital platform, a WhatsApp sales AI agent, lead-flow automation and an NFC/QR kit.",
    },
    unitIds: ["ia-automatizacion", "desarrollo-software", "cloud-infraestructura-iot"],
  },
  {
    id: "business-intelligence",
    name: "IA-ZR Business Intelligence",
    fromCop: 2800000,
    customQuote: false,
    focus: {
      es: "Centralización de datos, modelamiento y tableros ejecutivos en Power BI con definición de KPI.",
      en: "Data centralisation, modelling and executive Power BI dashboards with KPI definition.",
    },
    unitIds: ["analitica-datos-bi"],
  },
  {
    id: "transformacion-360",
    name: "IA-ZR Transformación 360",
    fromCop: 0,
    customQuote: true,
    focus: {
      es: "Diagnóstico integral, arquitectura tecnológica, software e IA a medida, seguridad, capacitación y acompañamiento gerencial.",
      en: "A full diagnosis, technology architecture, custom software and AI, security, training and management support.",
    },
    unitIds: ["consultoria-empresarial", "desarrollo-software", "ia-automatizacion", "ciberseguridad", "formacion-mentorias-academia"],
  },
];

export const tariffById = (id: string): TariffLine | undefined => tariffLines.find((t) => t.id === id);

export const pricingUnitLabel: Record<TariffLine["unit"] | "Cotización personalizada", { es: string; en: string }> = {
  "Por proyecto": { es: "Por proyecto", en: "Per project" },
  "Por hora": { es: "Por hora", en: "Per hour" },
  "Por unidad": { es: "Por unidad", en: "Per unit" },
  "Por mes": { es: "Por mes", en: "Per month" },
  "Cotización personalizada": { es: "Cotización personalizada", en: "Custom quote" },
};

/** Converts a COP amount to the display currency, rounding USD to a clean step. */
export function convertFromCop(cop: number, currency: CurrencyCode, rate = USD_COP_RATE): number {
  if (currency === "COP") return Math.round(cop);
  const usd = cop / rate;
  const step = usd >= 1000 ? 10 : usd >= 100 ? 5 : 1;
  return Math.round(usd / step) * step;
}

export function formatPrice(cop: number, currency: CurrencyCode, locale: "es" | "en", rate = USD_COP_RATE): string {
  const value = convertFromCop(cop, currency, rate);
  const n = new Intl.NumberFormat(locale === "es" ? "es-CO" : "en-US", { maximumFractionDigits: 0 }).format(value);
  return currency === "COP" ? `$ ${n} COP` : `US$ ${n}`;
}

/** The standard commercial note shown next to every price. */
export const pricingNote = {
  es: "Valores orientativos «desde», sujetos al alcance definitivo tras el diagnóstico. Los costos de terceros (hosting, dominio, licencias, consumo de APIs y tokens, WhatsApp Business API, pasarelas de pago, dispositivos NFC, impresión y envío) se facturan aparte. El tratamiento tributario aplica según la normativa vigente para la contratación acordada.",
  en: "Orientative “from” values, subject to the final scope after a diagnosis. Third-party costs (hosting, domain, licences, API and token usage, WhatsApp Business API, payment gateways, NFC devices, printing and shipping) are billed separately. Taxes apply under the regulations in force for the agreed contract.",
};

/** Lowest reference price among a unit's tariff lines (home grid "from"). */
export function unitStartingPrice(unitId: BusinessUnitId): TariffLine | undefined {
  return tariffLines.filter((t) => t.unitIds.includes(unitId) && t.unit !== "Por unidad").sort((a, b) => a.fromCop - b.fromCop)[0];
}
