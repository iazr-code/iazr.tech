import type { CityBusinessId } from "@/lib/data/city";

/**
 * The hero's "¿Qué quieres lograr?" search: local, instant, no API call.
 * Queries and entries are accent-folded; each query word may match an entry
 * word exactly, as a prefix, through a synonym of a common need, or with one
 * typo when the word is long. City solutions rank first because they light
 * up the city.
 */

export type SearchEntry = {
  id: string;
  kind: "city" | "service" | "demo";
  title: string;
  /** Extra words that describe the entry (unit, short description, business). */
  keywords: string;
  href: string;
  priceCop: number | null;
  monthly: boolean;
  /** Second line under the title (unit or business). */
  sub?: string;
  business?: CityBusinessId;
  /** Studio tab for demo entries. */
  tab?: string;
};

export type SearchHit = SearchEntry & { score: number };

export const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9ñ\s]/g, " ")
    .replace(/ñ/g, "n")
    .replace(/\s+/g, " ")
    .trim();

const STOP = new Set(
  "a al con de del el en la las lo los mi mis para por que se su sus un una uno y o quiero necesito tengo tener me hacer como mas the an and for to of my with i need want get show up on in at be your our".split(" ")
);

/** Words people use for a need, mapped to words the entries actually contain (both languages). */
const SYNONYMS: Record<string, string[]> = {
  whatsapp: ["whatsapp", "chat", "pedidos", "agentes", "orders"],
  chat: ["whatsapp", "chatbot", "chatbots"],
  pagina: ["web", "landing", "sitio"],
  paginas: ["web", "landing", "sitio"],
  web: ["pagina", "landing", "sitio", "website"],
  sitio: ["web", "pagina", "landing"],
  website: ["web", "landing", "site"],
  google: ["maps", "seo", "local"],
  aparecer: ["google", "maps", "seo"],
  vender: ["ventas", "pedidos", "whatsapp", "tienda"],
  ventas: ["tablero", "inventario", "pedidos", "sales"],
  sell: ["sales", "orders", "whatsapp", "shop"],
  sales: ["dashboard", "stock", "orders"],
  datos: ["tablero", "tableros", "power", "analitica", "reportes"],
  reportes: ["tablero", "tableros", "power", "bi"],
  excel: ["tablero", "tableros", "power", "automatizacion"],
  data: ["dashboard", "power", "analytics"],
  seguridad: ["proteger", "ciberseguridad", "protegidos", "informacion"],
  proteger: ["seguridad", "protegidos", "respaldos", "ciberseguridad"],
  hackers: ["seguridad", "ciberseguridad"],
  security: ["protected", "security", "cybersecurity"],
  protect: ["security", "protected", "backups"],
  respaldo: ["respaldos", "nube", "copias"],
  nube: ["respaldos", "cloud"],
  copias: ["respaldos"],
  backup: ["backups", "cloud"],
  automatizar: ["automatizacion", "automatizados", "procesos"],
  tareas: ["automatizacion", "procesos", "automatizados"],
  facturas: ["documentos", "automatizacion", "procesos"],
  automate: ["automated", "processes", "automation"],
  citas: ["agenda", "reservas", "chatbot", "citas"],
  reservas: ["citas", "reservas"],
  agenda: ["citas", "reservas"],
  appointments: ["appointments", "booking", "chatbot"],
  menu: ["qr"],
  qr: ["menu", "qr"],
  resenas: ["seo", "local", "resenas"],
  reviews: ["reviews", "seo", "local"],
  sensores: ["iot", "sensores", "maquinas"],
  maquinas: ["sensores", "iot"],
  sensors: ["iot", "sensors", "machines"],
  financiacion: ["financiacion", "formulacion", "proyecto", "proyectos"],
  funding: ["funding", "project", "formulation"],
  capacitacion: ["capacitado", "capacitacion", "formacion", "equipo"],
  curso: ["capacitacion", "formacion", "talleres"],
  training: ["trained", "training", "team"],
  estrategia: ["consultoria", "diagnostico", "planeacion"],
  consultoria: ["diagnostico", "consultoria"],
};

/** True when a and b differ by at most one insertion, deletion or substitution. */
function withinOne(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  // Two neighbouring letters swapped ("seguridda") is the commonest typo: one edit.
  if (a.length === b.length) {
    let k = 0;
    while (k < a.length && a[k] === b[k]) k += 1;
    if (k < a.length - 1 && a[k] === b[k + 1] && a[k + 1] === b[k] && a.slice(k + 2) === b.slice(k + 2)) return true;
  }
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
      continue;
    }
    edits += 1;
    if (edits > 1) return false;
    if (a.length > b.length) i += 1;
    else if (b.length > a.length) j += 1;
    else {
      i += 1;
      j += 1;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

/** How well one query word matches a list of entry words (0..1). */
function wordScore(q: string, words: string[]): number {
  let best = 0;
  for (const w of words) {
    if (w === q) return 1;
    if (q.length >= 3 && w.startsWith(q)) best = Math.max(best, 0.85);
    else if (q.length >= 5 && withinOne(q, w)) best = Math.max(best, 0.7);
  }
  return best;
}

const tokens = (s: string) => fold(s).split(" ").filter((t) => t.length >= 2 && !STOP.has(t));

export function match(query: string, index: SearchEntry[], limit = 5): SearchHit[] {
  const q = tokens(query);
  if (q.length === 0) return [];
  const hits: SearchHit[] = [];
  for (const e of index) {
    const title = tokens(e.title);
    const all = [...title, ...tokens(e.keywords)];
    let total = 0;
    let matched = 0;
    for (const word of q) {
      const direct = Math.max(wordScore(word, title) * 1.5, wordScore(word, all));
      let viaSynonym = 0;
      for (const syn of SYNONYMS[word] ?? []) viaSynonym = Math.max(viaSynonym, Math.max(wordScore(syn, title) * 1.5, wordScore(syn, all)) * 0.75);
      const best = Math.max(direct, viaSynonym);
      if (best > 0) matched += 1;
      total += best;
    }
    if (matched === 0 || matched < Math.ceil(q.length / 2)) continue;
    const boost = e.kind === "city" ? 1.3 : 1;
    hits.push({ ...e, score: (total / q.length) * boost });
  }
  hits.sort((a, b) => b.score - a.score);
  const seen = new Set<string>();
  const out: SearchHit[] = [];
  for (const h of hits) {
    if (seen.has(h.id)) continue;
    seen.add(h.id);
    out.push(h);
    if (out.length === limit) break;
  }
  return out;
}
