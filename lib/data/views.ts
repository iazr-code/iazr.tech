import type { Locale } from "@/lib/i18n/config";
import type { BusinessUnitId, LocalizedString, PricingUnit, ProjectShowcaseItem, ProjectStatus, SectorId, ServiceSheet } from "@/lib/types/iazr";
import { units } from "@/lib/data/units";
import { services } from "@/lib/data/servicesCatalog";
import { commercialPackages, tariffLines, unitStartingPrice } from "@/lib/data/pricingCatalog";
import { unitHighlights } from "@/lib/data/content";
import { SECTORS } from "@/lib/data/projectsCatalog";
import { cityBusinesses, type CityBusinessId, type EffectVariant, type SolutionEffect } from "@/lib/data/city";
import type { SearchEntry } from "@/lib/search/match";
import { DIAGNOSTIC, type Answer, type DiagnosticIcon } from "@/lib/diagnostic";
import { MAP_NAMES, OBJECTIVES, objectiveUnits, placeUnits, type LabelAnchor } from "@/lib/constellation";
import { getSiteCopy } from "@/lib/i18n/site-copy";

/**
 * Light, localised shapes for client components. They are built on the server
 * so the full catalogues (services, projects) never reach the browser bundle:
 * a client component receives only the fields it renders.
 */

export type UnitOption = { id: BusinessUnitId; code: string; name: string; icon: string };
export type ServiceView = { id: string; unitId: BusinessUnitId; href: string; name: string; short: string; cop: number; unit: PricingUnit };
export type ProjectView = {
  id: string;
  href: string;
  name: string;
  sectorId: SectorId;
  sector: string;
  skill: string;
  unitIds: BusinessUnitId[];
  codes: string;
  status: string;
  isReal: boolean;
  cover: string;
  coverAlt: string;
  /** Quick view: the solution in one paragraph, the result line, the stack and the year. */
  summary: string;
  result: string;
  tech: string[];
  year: string;
};
export type Option = { value: string; label: string };
export type OptionGroup = { label: string; options: Option[] };

export const STATUS_LABELS: Record<ProjectStatus, LocalizedString> = {
  "En producción": { es: "En producción", en: "In production" },
  Implementado: { es: "Implementado", en: "Implemented" },
  Piloto: { es: "Piloto", en: "Pilot" },
  MVP: { es: "MVP", en: "MVP" },
  "Caso demostrativo": { es: "Caso demostrativo", en: "Reference case" },
  "Prototipo funcional": { es: "Prototipo funcional", en: "Working prototype" },
};

export const statusLabel = (s: ProjectStatus, locale: Locale) => STATUS_LABELS[s][locale];

export const unitOptions = (locale: Locale): UnitOption[] => units.map((u) => ({ id: u.id, code: u.code, name: u.name[locale], icon: u.icon }));

export const unitCodes = (ids: BusinessUnitId[]) =>
  ids
    .map((id) => units.find((u) => u.id === id)?.code)
    .filter(Boolean)
    .join(" · ");

export function serviceView(s: ServiceSheet, locale: Locale): ServiceView {
  return {
    id: s.id,
    unitId: s.unitId,
    href: `/${locale}/servicios/${s.unitId}/${s.slug}`,
    name: s.name[locale],
    short: s.shortDescription[locale],
    cop: s.startingPriceCop,
    unit: s.pricingUnit,
  };
}

export const serviceViews = (locale: Locale) => services.map((s) => serviceView(s, locale));

export function projectView(p: ProjectShowcaseItem, locale: Locale): ProjectView {
  const t = statusLabel(p.status, locale);
  return {
    id: p.id,
    href: `/${locale}/proyectos/${p.slug}`,
    name: p.name[locale],
    sectorId: p.sectorId,
    sector: p.sector[locale],
    skill: p.primarySkill[locale],
    unitIds: p.unitIds,
    codes: unitCodes(p.unitIds),
    status: p.isRealClientProject ? `${locale === "es" ? "Proyecto real" : "Real project"} · ${t}` : t,
    isReal: p.isRealClientProject,
    cover: p.coverImage,
    coverAlt: p.coverAlt[locale],
    summary: p.solution[locale],
    result: p.resultsSummary[locale],
    tech: p.technologies.slice(0, 5),
    year: p.year,
  };
}

export type UnitMatrixView = {
  id: BusinessUnitId;
  code: string;
  icon: string;
  name: string;
  short: string;
  line: string;
  href: string;
  count: number;
  fromCop: number;
  fromUnit: PricingUnit;
  featured: Array<{ id: string; name: string; href: string; cop: number; unit: PricingUnit }>;
};

/** The home's nine-unit matrix: short copy, entry price and three key services per unit. */
export function unitMatrixViews(locale: Locale): UnitMatrixView[] {
  return units.map((u) => {
    const h = unitHighlights[u.id];
    const from = unitStartingPrice(u.id);
    return {
      id: u.id,
      code: u.code,
      icon: u.icon,
      name: u.name[locale],
      short: h.short[locale],
      line: h.line[locale],
      href: `/${locale}/servicios/${u.slug}`,
      count: services.filter((s) => s.unitId === u.id).length,
      fromCop: from?.fromCop ?? 0,
      fromUnit: from?.unit ?? "Cotización personalizada",
      featured: h.featured
        .map((id) => services.find((s) => s.id === id))
        .filter((s): s is ServiceSheet => Boolean(s))
        .map((s) => ({ id: s.id, name: s.name[locale], href: `/${locale}/servicios/${s.unitId}/${s.slug}`, cop: s.startingPriceCop, unit: s.pricingUnit })),
    };
  });
}

export type QuickQuoteUnit = { id: BusinessUnitId; code: string; short: string; options: Array<{ id: string; label: string; cop: number }> };

/**
 * The quick quote's three scopes per unit: the cheapest, middle and most
 * complete project-priced lines of that unit's price list (hourly, per-unit
 * and monthly lines are left to the full quote builder).
 */
export function quickQuoteUnits(locale: Locale): QuickQuoteUnit[] {
  return units.map((u) => {
    const lines = tariffLines.filter((t) => t.unitIds.includes(u.id) && t.unit === "Por proyecto").sort((a, b) => a.fromCop - b.fromCop);
    const pick = lines.length >= 3 ? [lines[0], lines[Math.floor((lines.length - 1) / 2)], lines[lines.length - 1]] : lines;
    return {
      id: u.id,
      code: u.code,
      short: unitHighlights[u.id].short[locale],
      options: pick.map((t) => ({ id: t.id, label: t.service[locale], cop: t.fromCop })),
    };
  });
}

export const sectorOptions = (ids: SectorId[], locale: Locale): Option[] => ids.map((id) => ({ value: id, label: SECTORS[id][locale] }));

/** The service select of the diagnosis form: packages, then each unit's services. */
export function serviceOptionGroups(locale: Locale): OptionGroup[] {
  return [
    { label: locale === "es" ? "Paquetes" : "Packages", options: commercialPackages.map((p) => ({ value: `paquete:${p.id}`, label: p.name })) },
    ...units.map((u) => ({
      label: `${u.code} · ${u.name[locale]}`,
      options: services.filter((s) => s.unitId === u.id).map((s) => ({ value: s.id, label: s.name[locale] })),
    })),
  ];
}

export type CitySolutionView = {
  id: string;
  label: string;
  serviceId: string;
  unitId: BusinessUnitId;
  href: string;
  /** "Desde" price of the service sheet; null for a custom quote. */
  priceCop: number | null;
  monthly: boolean;
  /** Prefilled WhatsApp message. */
  brief: string;
  effect: SolutionEffect;
  variant?: EffectVariant;
};

export type CityBusinessView = { id: CityBusinessId; name: string; solutions: CitySolutionView[] };

/** The hero city's businesses with each solution priced and linked from its service sheet. */
export function cityView(locale: Locale): CityBusinessView[] {
  return cityBusinesses.map((b) => ({
    id: b.id,
    name: b.name[locale],
    solutions: b.solutions.map((s) => {
      const service = services.find((x) => x.id === s.serviceId);
      if (!service) throw new Error(`cityView: unknown service ${s.serviceId}`);
      const label = s.label[locale];
      return {
        id: s.id,
        label,
        serviceId: s.serviceId,
        unitId: service.unitId,
        href: `/${locale}/servicios/${s.serviceId}`,
        priceCop: service.tariffId === null ? null : service.startingPriceCop,
        monthly: service.pricingUnit === "Por mes",
        brief:
          locale === "es"
            ? `Hola IA-ZR, en la ciudad vi «${label}» para ${b.as.es}. Quiero saber cómo aplicarlo en mi negocio.`
            : `Hi IA-ZR, in the city I saw "${label}" for ${b.as.en}. I'd like to know how to apply it to my business.`,
        effect: s.effect,
        variant: s.variant,
      };
    }),
  }));
}

const STUDIO_TAB_IDS = ["nfc", "agent", "security", "bi", "quote"] as const;

/**
 * The hero search index: the 15 city solutions (they light up the city), the
 * 190 catalogue services and the five studio demos. Served as static JSON per
 * locale (app/[locale]/search-index) and loaded when the visitor first types.
 */
export function searchView(locale: Locale): SearchEntry[] {
  const byId = new Map(services.map((s) => [s.id, s]));
  const unitShort = (id: BusinessUnitId) => unitHighlights[id].short[locale];
  const price = (s: ServiceSheet) => (s.tariffId === null ? null : s.startingPriceCop);
  const city: SearchEntry[] = cityBusinesses.flatMap((b) =>
    b.solutions.map((sol) => {
      const s = byId.get(sol.serviceId);
      if (!s) throw new Error(`searchView: unknown service ${sol.serviceId}`);
      return {
        id: `city/${b.id}/${sol.id}`,
        kind: "city" as const,
        title: sol.label[locale],
        keywords: `${b.name[locale]} ${s.name[locale]} ${s.shortDescription[locale]}`,
        href: `/${locale}#ciudad-${b.id}`,
        priceCop: price(s),
        monthly: s.pricingUnit === "Por mes",
        sub: b.name[locale],
        business: b.id,
      };
    })
  );
  const catalogue: SearchEntry[] = services.map((s) => ({
    id: `svc/${s.id}`,
    kind: "service" as const,
    title: s.name[locale],
    keywords: `${unitShort(s.unitId)} ${s.shortDescription[locale]}`,
    href: `/${locale}/servicios/${s.id}`,
    priceCop: price(s),
    monthly: s.pricingUnit === "Por mes",
    sub: unitShort(s.unitId),
  }));
  const tabs = getSiteCopy(locale).home.studioTabs;
  const demos: SearchEntry[] = STUDIO_TAB_IDS.map((tab) => ({
    id: `demo/${tab}`,
    kind: "demo" as const,
    title: tabs[tab].label,
    keywords: tabs[tab].line,
    href: `/${locale}#estudio-${tab}`,
    priceCop: null,
    monthly: false,
    sub: locale === "es" ? "Demo en vivo" : "Live demo",
    tab,
  }));
  return [...city, ...catalogue, ...demos];
}

export type DiagnosticQuestionView = {
  id: string;
  question: string;
  gapWhen: Answer;
  serviceId: string;
  label: string;
  priority: number;
  icon: DiagnosticIcon;
  href: string;
  priceCop: number | null;
  monthly: boolean;
};

/** The express diagnostic's six cards, each with the price and sheet of the service that closes its gap. */
export function diagnosticView(locale: Locale): DiagnosticQuestionView[] {
  return DIAGNOSTIC.map((q) => {
    const s = services.find((x) => x.id === q.serviceId);
    if (!s) throw new Error(`diagnosticView: unknown service ${q.serviceId}`);
    return {
      id: q.id,
      question: q.question[locale],
      gapWhen: q.gapWhen,
      serviceId: q.serviceId,
      label: q.label[locale],
      priority: q.priority,
      icon: q.icon,
      href: `/${locale}/servicios/${q.serviceId}`,
      priceCop: s.tariffId === null ? null : s.startingPriceCop,
      monthly: s.pricingUnit === "Por mes",
    };
  });
}

export type PriceCadence = "month" | "hour" | "unit" | null;
const cadence = (u: PricingUnit): PriceCadence => (u === "Por mes" ? "month" : u === "Por hora" ? "hour" : u === "Por unidad" ? "unit" : null);

export type ConstellationServiceView = { id: string; name: string; href: string; priceCop: number | null; per: PriceCadence; x: number; y: number };
export type ConstellationUnitView = {
  id: BusinessUnitId;
  code: string;
  name: string;
  /** One line, for the map label. */
  mapName: string;
  icon: string;
  href: string;
  x: number;
  y: number;
  label: { x: number; y: number; anchor: LabelAnchor };
  services: ConstellationServiceView[];
};
export type ObjectiveView = { id: string; label: string; units: BusinessUnitId[]; services: string[] };

/** The /servicios map: the nine units placed around the core, every service as a satellite, and the six objectives. */
export function constellationView(locale: Locale): { units: ConstellationUnitView[]; objectives: ObjectiveView[] } {
  const grouped = units.map((u) => services.filter((s) => s.unitId === u.id));
  const placed = placeUnits(grouped.map((g) => g.length));
  return {
    units: units.map((u, i) => ({
      id: u.id,
      code: u.code,
      name: unitHighlights[u.id].short[locale],
      mapName: MAP_NAMES[u.id][locale],
      icon: u.icon,
      href: `/${locale}/servicios/${u.slug}`,
      x: placed[i].x,
      y: placed[i].y,
      label: placed[i].label,
      services: grouped[i].map((s, j) => ({
        id: s.id,
        name: s.name[locale],
        href: `/${locale}/servicios/${s.unitId}/${s.slug}`,
        priceCop: s.tariffId === null ? null : s.startingPriceCop,
        per: cadence(s.pricingUnit),
        x: placed[i].satellites[j].x,
        y: placed[i].satellites[j].y,
      })),
    })),
    objectives: OBJECTIVES.map((o) => ({ id: o.id, label: o.label[locale], units: objectiveUnits(o), services: o.services })),
  };
}
