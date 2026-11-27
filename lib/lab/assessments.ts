import type { LocalizedString } from "@/lib/types/iazr";

/**
 * Four business self-assessments. Six questions each, answered on the same
 * four-step scale (0-3); the score is the share of the maximum (0-100). Every
 * question carries the recommendation shown when it scores low. Orientative
 * only: the page says it is not an audit.
 */

const L = (es: string, en: string): LocalizedString => ({ es, en });

export type AssessmentId = "madurez" | "ia" | "seguridad" | "analitica";

export type Assessment = {
  id: AssessmentId;
  title: LocalizedString;
  lead: LocalizedString;
  questions: Array<{ id: string; text: LocalizedString; advice: LocalizedString }>;
  /** Services suggested with the result (unit/slug ids). */
  serviceIds: string[];
};

export const SCALE: LocalizedString[] = [L("No", "No"), L("En parte", "Partly"), L("Casi siempre", "Mostly"), L("Sí, de forma sistemática", "Yes, systematically")];

export const ASSESSMENTS: Assessment[] = [
  {
    id: "madurez",
    title: L("Madurez digital", "Digital maturity"),
    lead: L("Qué tan digital es hoy la operación de tu organización.", "How digital your organisation's operations are today."),
    questions: [
      { id: "web", text: L("Tenemos un sitio web actualizado que explica lo que vendemos.", "We have an up-to-date website that explains what we sell."), advice: L("Publica un sitio claro con tus servicios, precios de referencia y un canal de contacto.", "Publish a clear website with your services, reference prices and a contact channel.") },
      { id: "canales", text: L("Respondemos a los clientes por canales digitales en minutos, no en horas.", "We reply to customers on digital channels within minutes, not hours."), advice: L("Centraliza WhatsApp y el correo, y automatiza las respuestas frecuentes.", "Centralise WhatsApp and email, and automate frequent answers.") },
      { id: "procesos", text: L("Nuestros procesos principales están digitalizados, no en papel.", "Our main processes are digital, not on paper."), advice: L("Mapea un proceso crítico y digitalízalo antes de pasar al siguiente.", "Map one critical process and digitise it before moving on to the next.") },
      { id: "datos", text: L("La información de clientes está en un solo sistema (CRM).", "Customer information lives in a single system (CRM)."), advice: L("Reúne contactos, historial y oportunidades en un CRM, aunque sea sencillo.", "Bring contacts, history and opportunities together in a CRM, even a simple one.") },
      { id: "colaboracion", text: L("El equipo trabaja con herramientas compartidas en la nube.", "The team works with shared cloud tools."), advice: L("Adopta almacenamiento y documentos compartidos con permisos por rol.", "Adopt shared storage and documents with role-based permissions.") },
      { id: "ventas", text: L("Podemos vender, agendar o cobrar en línea.", "We can sell, book or take payments online."), advice: L("Habilita agenda en línea y enlaces de pago de tu pasarela.", "Enable online booking and payment links from your payment provider.") },
    ],
    serviceIds: ["desarrollo-software/sitios-web-corporativos", "ia-automatizacion/agentes-ia-whatsapp", "consultoria-empresarial/transformacion-digital"],
  },
  {
    id: "ia",
    title: L("Preparación para IA", "AI readiness"),
    lead: L("Si tu organización está lista para un piloto de inteligencia artificial.", "Whether your organisation is ready for an artificial-intelligence pilot."),
    questions: [
      { id: "datos", text: L("Nuestros datos y documentos están ordenados y son accesibles.", "Our data and documents are organised and accessible."), advice: L("Antes de la IA, ordena las fuentes: documentos vigentes, sin duplicados y con responsable.", "Before AI, organise the sources: current documents, no duplicates and an owner.") },
      { id: "procesos", text: L("Los procesos que queremos mejorar están documentados.", "The processes we want to improve are documented."), advice: L("Documenta el proceso con sus pasos, reglas y excepciones.", "Document the process with its steps, rules and exceptions.") },
      { id: "casos", text: L("Tenemos casos de uso concretos y medibles.", "We have concrete, measurable use cases."), advice: L("Elige un caso con indicador claro (tiempo de respuesta, horas ahorradas).", "Pick one case with a clear indicator (response time, hours saved).") },
      { id: "patrocinio", text: L("Hay una persona responsable y apoyo de la dirección.", "There is a responsible person and support from leadership."), advice: L("Nombra un responsable del piloto con tiempo asignado.", "Name a pilot owner with time allocated.") },
      { id: "privacidad", text: L("Tenemos reglas sobre qué datos pueden usarse con IA.", "We have rules on which data can be used with AI."), advice: L("Define qué datos son sensibles y usa proveedores que no entrenan con ellos.", "Define which data is sensitive and use providers that don't train on it.") },
      { id: "recursos", text: L("Hay presupuesto y tiempo para un piloto de 4 a 8 semanas.", "There is budget and time for a 4-to-8-week pilot."), advice: L("Reserva un piloto acotado antes de comprometer una implementación completa.", "Set aside a scoped pilot before committing to a full implementation.") },
    ],
    serviceIds: ["ia-automatizacion/diagnostico-oportunidades-ia", "ia-automatizacion/capacitacion-adopcion-ia", "ia-automatizacion/sistemas-rag"],
  },
  {
    id: "seguridad",
    title: L("Seguridad básica", "Basic security"),
    lead: L("Las prácticas mínimas que protegen la información de tu organización.", "The minimum practices that protect your organisation's information."),
    questions: [
      { id: "mfa", text: L("Las cuentas importantes usan verificación en dos pasos.", "Important accounts use two-step verification."), advice: L("Activa la verificación en dos pasos en correo, banca y administradores.", "Turn on two-step verification for email, banking and admin accounts.") },
      { id: "copias", text: L("Hacemos copias de seguridad y probamos que se puedan restaurar.", "We back up and test that backups can be restored."), advice: L("Aplica la regla 3-2-1 y prueba una restauración cada trimestre.", "Apply the 3-2-1 rule and test a restore every quarter.") },
      { id: "actualizaciones", text: L("Equipos y programas se actualizan con regularidad.", "Devices and software are updated regularly."), advice: L("Activa las actualizaciones automáticas y retira el software sin soporte.", "Turn on automatic updates and retire unsupported software.") },
      { id: "contrasenas", text: L("Usamos un gestor de contraseñas y no las compartimos.", "We use a password manager and don't share passwords."), advice: L("Adopta un gestor de contraseñas para el equipo.", "Adopt a password manager for the team.") },
      { id: "accesos", text: L("Los accesos se dan por rol y se retiran cuando alguien se va.", "Access is granted by role and removed when someone leaves."), advice: L("Revisa los accesos cada trimestre y define el retiro al terminar un contrato.", "Review access every quarter and define removal when a contract ends.") },
      { id: "phishing", text: L("El equipo sabe reconocer correos fraudulentos.", "The team can recognise fraudulent emails."), advice: L("Haz una sesión de concienciación con ejemplos reales.", "Run an awareness session with real examples.") },
    ],
    serviceIds: ["ciberseguridad/diagnostico-inicial-seguridad", "ciberseguridad/estrategia-copias-seguridad", "ciberseguridad/concienciacion-personal"],
  },
  {
    id: "analitica",
    title: L("Analítica de datos", "Data analytics"),
    lead: L("Qué tan bien conviertes tus datos en decisiones.", "How well you turn your data into decisions."),
    questions: [
      { id: "fuentes", text: L("Nuestras fuentes de datos están integradas, no en hojas sueltas.", "Our data sources are integrated, not in loose spreadsheets."), advice: L("Integra las fuentes principales en una base o modelo común.", "Integrate the main sources into a common database or model.") },
      { id: "kpi", text: L("Tenemos indicadores definidos con meta y responsable.", "We have defined indicators with a target and an owner."), advice: L("Define entre 5 y 8 indicadores con fórmula, meta y responsable.", "Define 5 to 8 indicators with a formula, target and owner.") },
      { id: "frecuencia", text: L("Los reportes se actualizan solos, sin armarlos a mano.", "Reports update themselves, without being built by hand."), advice: L("Automatiza la actualización de los reportes recurrentes.", "Automate the refresh of recurring reports.") },
      { id: "calidad", text: L("Confiamos en la calidad de los datos.", "We trust the quality of our data."), advice: L("Establece reglas de calidad: campos obligatorios, catálogos y validaciones.", "Set quality rules: required fields, catalogues and validations.") },
      { id: "herramientas", text: L("Usamos una herramienta de BI como Power BI.", "We use a BI tool such as Power BI."), advice: L("Construye un primer tablero con los indicadores clave.", "Build a first dashboard with the key indicators.") },
      { id: "decisiones", text: L("Las decisiones importantes se toman mirando datos.", "Important decisions are made looking at data."), advice: L("Incluye la revisión de indicadores en las reuniones de dirección.", "Include an indicator review in leadership meetings.") },
    ],
    serviceIds: ["analitica-datos-bi/consultoria-analitica-datos", "analitica-datos-bi/power-bi", "analitica-datos-bi/procesos-etl-elt"],
  },
];

export type AssessmentLevel = "inicial" | "desarrollo" | "establecido" | "avanzado";

export const LEVELS: Record<AssessmentLevel, LocalizedString> = {
  inicial: L("Inicial", "Initial"),
  desarrollo: L("En desarrollo", "Developing"),
  establecido: L("Establecido", "Established"),
  avanzado: L("Avanzado", "Advanced"),
};

export function levelFor(score: number): AssessmentLevel {
  if (score >= 80) return "avanzado";
  if (score >= 60) return "establecido";
  if (score >= 35) return "desarrollo";
  return "inicial";
}

/** Score 0-100 from answers 0-3 (unanswered questions count as 0). */
export function scoreAssessment(a: Assessment, answers: Record<string, number>): { score: number; level: AssessmentLevel; advice: LocalizedString[] } {
  const max = a.questions.length * 3;
  const got = a.questions.reduce((n, q) => n + Math.min(3, Math.max(0, Math.round(answers[q.id] ?? 0))), 0);
  const score = Math.round((got / max) * 100);
  const advice = a.questions.filter((q) => (answers[q.id] ?? 0) <= 1).map((q) => q.advice);
  return { score, level: levelFor(score), advice };
}
