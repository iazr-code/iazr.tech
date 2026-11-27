import type { Locale } from "@/lib/i18n/config";
import type { BusinessUnitId, LocalizedString, PricingUnit, ProjectShowcaseItem, ProjectStatus, SectorId, ServiceSheet } from "@/lib/types/iazr";
import { units } from "@/lib/data/units";
import { services } from "@/lib/data/servicesCatalog";
import { commercialPackages } from "@/lib/data/pricingCatalog";
import { SECTORS } from "@/lib/data/projectsCatalog";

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
  };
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
