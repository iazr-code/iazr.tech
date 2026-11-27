import type { BusinessUnitId, LocalizedString } from "@/lib/types/iazr";

/**
 * The solution advisor: six questions, a deterministic score per business
 * unit and the reasons behind it. Pure and catalogue-agnostic (the services
 * arrive as light views), so it runs in the browser without the catalogue
 * bundle and is unit-tested.
 */

const L = (es: string, en: string): LocalizedString => ({ es, en });

export type AdvisorAnswers = {
  client: "emprendedor" | "pyme" | "empresa" | "publico" | "educativa" | "profesional";
  goal: "atender" | "vender" | "automatizar" | "datos" | "seguridad" | "proyecto" | "formar";
  current: "nada" | "manual" | "aislado" | "datos";
  urgency: "ahora" | "trimestre" | "explorando";
  budget: "menos-2m" | "2m-5m" | "5m-15m" | "mas-15m" | "sin-definir";
  team: "ninguno" | "basico" | "ti";
};

export type AdvisorQuestion = { id: keyof AdvisorAnswers; title: LocalizedString; options: Array<{ value: string; label: LocalizedString }> };

export const ADVISOR_QUESTIONS: AdvisorQuestion[] = [
  {
    id: "client",
    title: L("¿Qué tipo de organización eres?", "What kind of organisation are you?"),
    options: [
      { value: "emprendedor", label: L("Emprendedor o independiente", "Entrepreneur or freelancer") },
      { value: "pyme", label: L("PYME", "SME") },
      { value: "empresa", label: L("Mediana o gran empresa", "Mid-size or large company") },
      { value: "publico", label: L("Entidad pública o alcaldía", "Public body or municipality") },
      { value: "educativa", label: L("Institución educativa", "Educational institution") },
      { value: "profesional", label: L("Profesional o estudiante", "Professional or student") },
    ],
  },
  {
    id: "goal",
    title: L("¿Qué quieres lograr primero?", "What do you want to achieve first?"),
    options: [
      { value: "atender", label: L("Atender clientes más rápido", "Serve customers faster") },
      { value: "vender", label: L("Vender más y aparecer en Google", "Sell more and show up on Google") },
      { value: "automatizar", label: L("Automatizar tareas y procesos", "Automate tasks and processes") },
      { value: "datos", label: L("Decidir con datos e indicadores", "Decide with data and indicators") },
      { value: "seguridad", label: L("Proteger la información", "Protect information") },
      { value: "proyecto", label: L("Formular o financiar un proyecto", "Formulate or fund a project") },
      { value: "formar", label: L("Formar a mi equipo o formarme", "Train my team or myself") },
    ],
  },
  {
    id: "current",
    title: L("¿Cómo está hoy tu operación?", "How do your operations look today?"),
    options: [
      { value: "nada", label: L("Sin sitio web ni sistemas propios", "No website or systems of my own") },
      { value: "manual", label: L("Tengo herramientas, pero mucho trabajo manual", "I have tools, but lots of manual work") },
      { value: "aislado", label: L("Tengo sistemas que no se comunican", "I have systems that don't talk to each other") },
      { value: "datos", label: L("Tengo datos, pero no los aprovecho", "I have data, but I don't use it") },
    ],
  },
  {
    id: "urgency",
    title: L("¿Para cuándo lo necesitas?", "When do you need it?"),
    options: [
      { value: "ahora", label: L("Lo antes posible", "As soon as possible") },
      { value: "trimestre", label: L("En los próximos meses", "In the next few months") },
      { value: "explorando", label: L("Estoy explorando", "I'm exploring") },
    ],
  },
  {
    id: "budget",
    title: L("¿Qué presupuesto tienes en mente?", "What budget do you have in mind?"),
    options: [
      { value: "menos-2m", label: L("Menos de $ 2.000.000 COP", "Under COP 2,000,000") },
      { value: "2m-5m", label: L("$ 2 a $ 5 millones COP", "COP 2 to 5 million") },
      { value: "5m-15m", label: L("$ 5 a $ 15 millones COP", "COP 5 to 15 million") },
      { value: "mas-15m", label: L("Más de $ 15 millones COP", "Over COP 15 million") },
      { value: "sin-definir", label: L("Aún no lo sé", "Not sure yet") },
    ],
  },
  {
    id: "team",
    title: L("¿Cuentas con equipo técnico?", "Do you have a technical team?"),
    options: [
      { value: "ninguno", label: L("No", "No") },
      { value: "basico", label: L("Una persona que apoya", "Someone who helps out") },
      { value: "ti", label: L("Sí, un área de TI", "Yes, an IT department") },
    ],
  },
];

type Weight = [BusinessUnitId, number, LocalizedString];

const GOAL: Record<AdvisorAnswers["goal"], Weight[]> = {
  atender: [
    ["ia-automatizacion", 5, L("Un agente de IA responde, califica y agenda las 24 horas.", "An AI agent answers, qualifies and books around the clock.")],
    ["presencia-digital-crecimiento", 1, L("Tu canal de contacto tiene que ser fácil de encontrar.", "Your contact channel has to be easy to find.")],
  ],
  vender: [
    ["presencia-digital-crecimiento", 5, L("SEO, conversión y analítica para atraer y convertir visitas.", "SEO, conversion and analytics to attract and convert visits.")],
    ["desarrollo-software", 3, L("Un sitio o una tienda que convierte visitas en pedidos.", "A website or store that turns visits into orders.")],
    ["ia-automatizacion", 2, L("Un agente de ventas que responde sin demora.", "A sales agent that replies without delay.")],
  ],
  automatizar: [
    ["ia-automatizacion", 5, L("Flujos con n8n e IA eliminan tareas repetitivas.", "n8n and AI workflows remove repetitive tasks.")],
    ["desarrollo-software", 3, L("Integrar tus sistemas evita la doble digitación.", "Integrating your systems avoids double data entry.")],
    ["consultoria-empresarial", 1, L("Conviene mapear el proceso antes de automatizarlo.", "It pays to map the process before automating it.")],
  ],
  datos: [
    ["analitica-datos-bi", 5, L("Tableros e indicadores para decidir con datos.", "Dashboards and indicators to decide with data.")],
    ["desarrollo-software", 1, L("Centralizar los datos en una base confiable.", "Centralise the data in a reliable database.")],
  ],
  seguridad: [
    ["ciberseguridad", 5, L("Un diagnóstico y controles proporcionales al riesgo.", "A diagnosis and controls proportional to the risk.")],
    ["cloud-infraestructura-iot", 2, L("Copias de seguridad e infraestructura bien configurada.", "Backups and well-configured infrastructure.")],
  ],
  proyecto: [
    ["formulacion-gestion-proyectos", 5, L("Formulación con MGA, marco lógico y presupuesto.", "Formulation with MGA, a logical framework and a budget.")],
    ["consultoria-empresarial", 2, L("Una planeación estratégica que sustente el proyecto.", "Strategic planning to support the project.")],
  ],
  formar: [
    ["formacion-mentorias-academia", 5, L("Mentorías y talleres prácticos para tu equipo.", "Hands-on mentoring and workshops for your team.")],
    ["ia-automatizacion", 1, L("Adopción de IA con casos de uso reales.", "AI adoption with real use cases.")],
  ],
};

const CLIENT: Record<AdvisorAnswers["client"], Weight[]> = {
  emprendedor: [
    ["presencia-digital-crecimiento", 2, L("Para un negocio que empieza, la visibilidad es lo primero.", "For a new business, visibility comes first.")],
    ["ia-automatizacion", 1, L("Automatizar la atención te libera tiempo desde el inicio.", "Automating customer service frees up your time from day one.")],
  ],
  pyme: [
    ["ia-automatizacion", 2, L("En una PYME, la atención automatizada rinde de inmediato.", "In an SME, automated customer service pays off right away.")],
    ["presencia-digital-crecimiento", 1, L("Más clientes te encuentran en Google.", "More customers find you on Google.")],
  ],
  empresa: [
    ["consultoria-empresarial", 2, L("A esta escala, los procesos y el gobierno van primero.", "At this scale, processes and governance come first.")],
    ["analitica-datos-bi", 1, L("Indicadores comunes para todas las áreas.", "Shared indicators for every department.")],
    ["ciberseguridad", 1, L("Más sistemas implica más superficie que proteger.", "More systems means more surface to protect.")],
  ],
  publico: [
    ["formulacion-gestion-proyectos", 3, L("La inversión pública se formula con MGA y marco lógico.", "Public investment is formulated with MGA and a logical framework.")],
    ["analitica-datos-bi", 1, L("Seguimiento con indicadores de producto y resultado.", "Monitoring with output and outcome indicators.")],
  ],
  educativa: [
    ["formacion-mentorias-academia", 3, L("Formación de docentes y equipos con acompañamiento.", "Training for teachers and teams, with support.")],
    ["desarrollo-software", 1, L("Una plataforma propia para tus programas.", "A platform of your own for your programmes.")],
  ],
  profesional: [
    ["formacion-mentorias-academia", 2, L("Mentorías técnicas a tu ritmo, respetando la autoría.", "Technical mentoring at your pace, respecting authorship.")],
    ["presencia-digital-crecimiento", 1, L("Una presencia profesional que te represente.", "A professional presence that represents you.")],
  ],
};

const CURRENT: Record<AdvisorAnswers["current"], Weight[]> = {
  nada: [
    ["desarrollo-software", 2, L("Empezar por una presencia web propia.", "Start with a web presence of your own.")],
    ["presencia-digital-crecimiento", 1, L("Que tu negocio exista en Google y en mapas.", "Make your business exist on Google and maps.")],
  ],
  manual: [
    ["ia-automatizacion", 2, L("Las tareas manuales son la primera fuente de ahorro.", "Manual tasks are the first source of savings.")],
    ["consultoria-empresarial", 1, L("Ordenar el proceso multiplica el efecto de la automatización.", "Organising the process multiplies the effect of automation.")],
  ],
  aislado: [
    ["desarrollo-software", 2, L("Integrar los sistemas que hoy no se comunican.", "Integrate the systems that don't talk to each other today.")],
    ["cloud-infraestructura-iot", 1, L("Una infraestructura que soporte la integración.", "An infrastructure that supports the integration.")],
  ],
  datos: [["analitica-datos-bi", 2, L("Ya tienes los datos: falta convertirlos en decisiones.", "You already have the data: it just needs to become decisions.")]],
};

/** Services the advisor reaches for first, by goal (unit/slug ids). */
export const PREFERRED: Record<AdvisorAnswers["goal"], string[]> = {
  atender: ["ia-automatizacion/agentes-ia-whatsapp", "ia-automatizacion/chatbots-inteligentes", "presencia-digital-crecimiento/google-business-profile"],
  vender: [
    "presencia-digital-crecimiento/seo-local",
    "presencia-digital-crecimiento/optimizacion-conversiones",
    "desarrollo-software/landing-pages",
    "desarrollo-software/tiendas-virtuales",
    "ia-automatizacion/agentes-de-ventas",
  ],
  automatizar: ["ia-automatizacion/automatizacion-procesos-ia", "desarrollo-software/integraciones-sistemas", "consultoria-empresarial/gestion-por-procesos"],
  datos: ["analitica-datos-bi/power-bi", "analitica-datos-bi/tableros-ejecutivos", "analitica-datos-bi/procesos-etl-elt", "desarrollo-software/aplicaciones-bases-datos"],
  seguridad: ["ciberseguridad/diagnostico-inicial-seguridad", "ciberseguridad/estrategia-copias-seguridad", "cloud-infraestructura-iot/respaldos"],
  proyecto: [
    "formulacion-gestion-proyectos/metodologia-mga",
    "formulacion-gestion-proyectos/proyectos-ctei",
    "consultoria-empresarial/planeacion-estrategica",
    "consultoria-empresarial/diagnostico-empresarial",
  ],
  formar: ["formacion-mentorias-academia/talleres-especializados", "formacion-mentorias-academia/capacitacion-empresarial", "ia-automatizacion/capacitacion-adopcion-ia"],
};

/** The highest budget each answer allows (COP); a custom quote needs at least the middle bands. */
export const BUDGET_MAX: Record<AdvisorAnswers["budget"], number> = {
  "menos-2m": 2_000_000,
  "2m-5m": 5_000_000,
  "5m-15m": 15_000_000,
  "mas-15m": Number.POSITIVE_INFINITY,
  "sin-definir": Number.POSITIVE_INFINITY,
};

export type CatalogEntry = { id: string; unitId: BusinessUnitId; cop: number };

export type UnitRecommendation = { unitId: BusinessUnitId; score: number; reasons: LocalizedString[]; serviceIds: string[] };

export type AdvisorResult = {
  units: UnitRecommendation[];
  /** IA-ZR Control fits (a business that serves customers every day). */
  control: boolean;
  /** A recurring plan when there is no technical team to run the solution. */
  planId: string | null;
  next: LocalizedString;
};

function pickServices(unitId: BusinessUnitId, a: AdvisorAnswers, catalog: CatalogEntry[], take = 2): string[] {
  const max = BUDGET_MAX[a.budget];
  const allowCustom = a.budget === "5m-15m" || a.budget === "mas-15m" || a.budget === "sin-definir";
  const ofUnit = catalog.filter((s) => s.unitId === unitId);
  const preferred = PREFERRED[a.goal].map((id) => ofUnit.find((s) => s.id === id)).filter((s): s is CatalogEntry => Boolean(s));
  const rest = ofUnit.filter((s) => !preferred.includes(s)).sort((x, y) => (x.cop || Infinity) - (y.cop || Infinity));
  const fits = (s: CatalogEntry) => (s.cop > 0 ? s.cop <= max : allowCustom);
  const chosen = [...preferred, ...rest].filter(fits).slice(0, take);
  if (chosen.length) return chosen.map((s) => s.id);
  // Nothing fits the budget: offer the unit's most affordable entry point.
  const cheapest = ofUnit.filter((s) => s.cop > 0).sort((x, y) => x.cop - y.cop)[0];
  return cheapest ? [cheapest.id] : [];
}

/** Scores every unit from the answers and returns the top three with their reasons and services. */
export function recommend(a: AdvisorAnswers, catalog: CatalogEntry[]): AdvisorResult {
  const scores = new Map<BusinessUnitId, { score: number; reasons: LocalizedString[] }>();
  for (const [unitId, w, reason] of [...GOAL[a.goal], ...CLIENT[a.client], ...CURRENT[a.current]]) {
    const cur = scores.get(unitId) ?? { score: 0, reasons: [] };
    cur.score += w;
    if (!cur.reasons.some((r) => r.es === reason.es)) cur.reasons.push(reason);
    scores.set(unitId, cur);
  }
  const ranked = [...scores.entries()]
    .sort((x, y) => y[1].score - x[1].score || x[0].localeCompare(y[0]))
    .slice(0, 3)
    .map(([unitId, v]) => ({ unitId, score: v.score, reasons: v.reasons, serviceIds: pickServices(unitId, a, catalog) }));

  const control = (a.goal === "atender" || a.goal === "vender") && (a.client === "emprendedor" || a.client === "pyme");
  const planId =
    a.team === "ninguno"
      ? a.goal === "atender"
        ? "administracion-agentes"
        : a.goal === "automatizar"
          ? "soporte-automatizaciones"
          : a.goal === "vender"
            ? "mantenimiento-web"
            : "acompanamiento"
      : null;
  const next =
    a.urgency === "ahora"
      ? L("Empieza por el diagnóstico: con él llegas a una propuesta escrita con alcance, costos y cronograma.", "Start with the diagnosis: it leads to a written proposal with scope, costs and schedule.")
      : a.urgency === "trimestre"
        ? L("Agenda el diagnóstico con tiempo para incluir la propuesta en tu planeación.", "Book the diagnosis early so the proposal fits your planning.")
        : L("Revisa las fichas recomendadas y, cuando quieras, solicita el diagnóstico.", "Review the recommended sheets and request the diagnosis whenever you like.");
  return { units: ranked, control, planId, next };
}
