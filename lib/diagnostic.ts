import type { LocalizedString } from "@/lib/types/iazr";
import type { Locale } from "@/lib/i18n/config";

/**
 * Diagnóstico express: six yes/no cards a MiPyme owner swipes in half a
 * minute. Each answer that reveals a gap points at the real service that
 * closes it; the three highest-priority gaps become "Tu ruta digital". The
 * maturity figure is the share of good answers, shown as orientative.
 */

export type Answer = "yes" | "no";
export type DiagnosticIcon = "whatsapp" | "map" | "web" | "chart" | "shield" | "flow";

export type DiagnosticQuestion = {
  id: string;
  question: LocalizedString;
  /** The answer that reveals the gap. */
  gapWhen: Answer;
  /** ServiceSheet id that closes the gap. */
  serviceId: string;
  /** What the visitor gets, as a short line. */
  label: LocalizedString;
  /** 1 = recommended first. */
  priority: number;
  icon: DiagnosticIcon;
};

const L = (es: string, en: string): LocalizedString => ({ es, en });

export const DIAGNOSTIC: DiagnosticQuestion[] = [
  { id: "whatsapp", question: L("¿Tus clientes te escriben por WhatsApp?", "Do your customers message you on WhatsApp?"), gapWhen: "yes", serviceId: "ia-automatizacion/agentes-ia-whatsapp", label: L("Un agente de IA que responde por ti", "An AI agent that answers for you"), priority: 1, icon: "whatsapp" },
  { id: "google", question: L("¿Apareces en Google Maps cuando te buscan?", "Do you show up on Google Maps when people search?"), gapWhen: "no", serviceId: "presencia-digital-crecimiento/google-business-profile", label: L("Aparecer en Google Maps", "Show up on Google Maps"), priority: 2, icon: "map" },
  { id: "web", question: L("¿Tu negocio tiene página web propia?", "Does your business have its own website?"), gapWhen: "no", serviceId: "desarrollo-software/landing-pages", label: L("Tu página web", "Your website"), priority: 3, icon: "web" },
  { id: "ventas", question: L("¿Sabes cuánto vendiste ayer sin abrir un Excel?", "Do you know yesterday's sales without opening a spreadsheet?"), gapWhen: "no", serviceId: "analitica-datos-bi/tableros-operativos", label: L("Tus ventas en un tablero", "Your sales on a dashboard"), priority: 4, icon: "chart" },
  { id: "respaldo", question: L("¿Tienes copia de seguridad de tu información?", "Do you back up your business data?"), gapWhen: "no", serviceId: "cloud-infraestructura-iot/respaldos", label: L("Respaldos en la nube", "Cloud backups"), priority: 5, icon: "shield" },
  { id: "tareas", question: L("¿Repites las mismas tareas todos los días?", "Do you repeat the same tasks every day?"), gapWhen: "yes", serviceId: "ia-automatizacion/automatizacion-procesos-ia", label: L("Automatizar esas tareas", "Automate those tasks"), priority: 6, icon: "flow" },
];

export function diagnose(answers: Partial<Record<string, Answer>>): { gaps: DiagnosticQuestion[]; top: DiagnosticQuestion[]; maturity: number } {
  const gaps = DIAGNOSTIC.filter((q) => answers[q.id] === q.gapWhen).sort((a, b) => a.priority - b.priority);
  const good = DIAGNOSTIC.filter((q) => answers[q.id] !== undefined && answers[q.id] !== q.gapWhen).length;
  return { gaps, top: gaps.slice(0, 3), maturity: Math.round((100 * good) / DIAGNOSTIC.length) };
}

/** The WhatsApp message: every answer, then the solutions wanted. */
export function diagnosticBrief(answers: Partial<Record<string, Answer>>, locale: Locale): string {
  const yes = locale === "es" ? "Sí" : "Yes";
  const no = "No";
  const lines = DIAGNOSTIC.filter((q) => answers[q.id]).map((q) => `• ${q.question[locale]} ${answers[q.id] === "yes" ? yes : no}`);
  const top = diagnose(answers).top.map((q) => q.label[locale]);
  const intro = locale === "es" ? "Hola IA-ZR, hice el diagnóstico express:" : "Hi IA-ZR, I took the express check:";
  const want = locale === "es" ? "Me interesa:" : "I'm interested in:";
  return [intro, ...lines, top.length ? `${want} ${top.join(", ")}.` : ""].filter(Boolean).join("\n");
}
