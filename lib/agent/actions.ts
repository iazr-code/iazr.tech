/**
 * Client tool actions for the AI assistant. Each visitor message is read for
 * intents the page can carry out itself (open the booking drawer, open and
 * prefill the ROI calculator, show a case, go to the flow or the client
 * portal). Detection is deterministic and runs in the browser; the server only
 * receives the action codes so the model can mention what already happened.
 */

import type { CityBusinessId } from "@/lib/data/city";

export type ActionCode = "booking" | "roi" | "quote" | "case" | "flow" | "portal" | "city";

export type RoiPrefill = { daily?: number; hours?: number; value?: number; currency?: "USD" | "COP" };

export type AgentAction =
  | { code: "booking" }
  | { code: "roi"; prefill: RoiPrefill }
  | { code: "quote" }
  | { code: "case"; id: string }
  | { code: "flow" }
  | { code: "portal" }
  | { code: "city"; id: CityBusinessId };

export const ACTION_CODES: readonly ActionCode[] = ["booking", "roi", "quote", "case", "flow", "portal", "city"];

/** The hero city's businesses, by the words a visitor uses for their own (accent-folded). */
const CITY: [RegExp, CityBusinessId][] = [
  [/restaurante|restaurant|cafeteria|\bcafe\b|comidas rapidas|panaderia|bakery|pizzeria/, "restaurante"],
  [/clinica|consultorio|odontolog|dental|medic|\bips\b|clinic|veterinari/, "clinica"],
  [/taller|fabrica|planta de|manufactur|workshop|factory|carpinteria/, "taller"],
  [/oficina|contador|contable|abogad|despacho|agencia|office|accountan|law firm|agency/, "oficina"],
  [/tienda|minimercado|supermercado|almacen|ferreteria|drogueria|\bshop\b|\bstore\b|boutique/, "tienda"],
];
/** Words that make it the visitor's own business ("tengo", "mi", "somos", "I run"…). */
const OWNS = /\b(tengo|mi|mis|nuestro|nuestra|somos|manejo|administro|soy (?:el |la )?(?:dueno|duena|gerente|propietari\w*)|i have|i own|i run|my|our|we (?:run|own|have|are))\b/;

const CASES: [RegExp, string][] = [
  [/zolaris/, "zolaris"],
  [/campana/, "la-campana"],
  [/emssanar/, "emssanar-eps"],
  [/paisajes\s+sonoros/, "paisajes-sonoros"],
  [/dozurcol/, "dozurcol-pasto"],
  [/sandra|portafolio\s+sst/, "portafolio-sandra"],
  [/panini/, "panini-2026"],
  [/sonora/, "metodo-sonora"],
  [/medsys|med\s*sys/, "sst-medsys"],
];

const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** "1.500", "1,500", "1500" and "2k" to numbers. */
function toNumber(raw: string): number {
  const k = /k$/i.test(raw);
  const digits = raw.replace(/k$/i, "").replace(/[.,](?=\d{3}\b)/g, "").replace(",", ".");
  const v = Number.parseFloat(digits);
  return Number.isFinite(v) ? v * (k ? 1000 : 1) : NaN;
}

export function parseRoiPrefill(text: string): RoiPrefill {
  const t = fold(text);
  const out: RoiPrefill = {};
  const daily = t.match(/(\d[\d.,]*k?)\s*(?:mensajes|consultas|chats|clientes|leads|messages|enquiries|inquiries|chats?)\b/);
  if (daily) out.daily = toNumber(daily[1]);
  const hours = t.match(/(\d[\d.,]*)\s*(?:h|hrs?|horas|hours)\b/);
  if (hours) out.hours = toNumber(hours[1]);
  const money =
    t.match(/(?:\$|usd|cop)\s*(\d[\d.,]*k?)/) ?? t.match(/(\d[\d.,]*k?)\s*(?:usd|dolares|dollars|cop|pesos|mil pesos)\b/);
  if (money) {
    let value = toNumber(money[1]);
    if (/mil pesos/.test(money[0])) value *= 1000;
    out.value = value;
    out.currency = /cop|pesos/.test(money[0]) || value >= 20000 ? "COP" : "USD";
  }
  for (const key of Object.keys(out) as (keyof RoiPrefill)[]) {
    const v = out[key];
    if (typeof v === "number" && !(v > 0)) delete out[key];
  }
  return out;
}

export function detectActions(text: string): AgentAction[] {
  const t = fold(text);
  const actions: AgentAction[] = [];
  const prefill = parseRoiPrefill(text);
  const wantsRoi =
    /\broi\b|retorno|calcul|ahorr|cuanto (?:me )?(?:ahorro|gano)|return on|calculat|savings/.test(t) ||
    (Object.keys(prefill).length >= 2);
  // "How much does X cost?" is a price question the assistant answers; it opens nothing.
  if (wantsRoi) actions.push({ code: "roi", prefill });
  else if (/cotiz|presupuesto|\bquote\b|estimate/.test(t)) actions.push({ code: "quote" });
  if (/agend|\bcita\b|reserv|diagnostico|llamada|reunion|\bbook|schedul|appointment|\bcall\b|meeting/.test(t)) actions.push({ code: "booking" });
  const hit = CASES.find(([re]) => re.test(t));
  if (hit) actions.push({ code: "case", id: hit[1] });
  else if (/\bcasos?\b|proyectos?|case stud|portfolio|projects?\b/.test(t) && /\b(ver|muestra|ensena|show|see)\b/.test(t)) actions.push({ code: "case", id: "zolaris" });
  if (/escane|escaner|camara|\bnfc\b|\bqr\b|scanner|camera/.test(t) && /\b(prob|ver|demo|try|show|muestra)/.test(t)) actions.push({ code: "flow" });
  if (/biometr|passkey|huella|face ?id|touch ?id|windows hello|webauthn|portal de clientes|client portal/.test(t)) actions.push({ code: "portal" });
  // "Tengo un restaurante": fly to that business in the hero city. A business only mentioned opens nothing.
  const business = OWNS.test(t) ? CITY.find(([re]) => re.test(t)) : undefined;
  if (business) actions.push({ code: "city", id: business[1] });
  // Booking and a calculation in one message: keep both; never more than three moves at once.
  return actions.slice(0, 3);
}
