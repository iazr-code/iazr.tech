/**
 * Shared domain types for the IA-ZR catalogue: business units, service sheets,
 * pricing and the project showcase. Every bilingual field is a LocalizedString.
 */

export type CurrencyCode = "COP" | "USD";
export type LocaleCode = "es" | "en";

export type PricingUnit = "Por proyecto" | "Por hora" | "Por unidad" | "Por mes" | "Cotización personalizada";

export type BusinessUnitId =
  | "ia-automatizacion"
  | "desarrollo-software"
  | "analitica-datos-bi"
  | "ciberseguridad"
  | "cloud-infraestructura-iot"
  | "presencia-digital-crecimiento"
  | "consultoria-empresarial"
  | "formulacion-gestion-proyectos"
  | "formacion-mentorias-academia";

export type ProjectStatus = "En producción" | "Implementado" | "Piloto" | "MVP" | "Caso demostrativo" | "Prototipo funcional";

export interface LocalizedString {
  es: string;
  en: string;
}

export interface LocalizedList {
  es: string[];
  en: string[];
}

export type ContractModality = "Proyecto" | "Recurrente" | "Producto" | "Horas";

export interface BusinessUnit {
  id: BusinessUnitId;
  code: `U0${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9}`;
  slug: BusinessUnitId;
  commercialName: string;
  name: LocalizedString;
  objective: LocalizedString;
  summary: LocalizedString;
  /** The organisational pain this unit answers (home "needs" section). */
  pain: { title: LocalizedString; body: LocalizedString };
  /** Lucide icon name rendered by UnitIcon. */
  icon: string;
  sectors: LocalizedList;
  /** Honest scope note (allies, legal limits, academic integrity…). */
  scopeNote?: LocalizedString;
}

export interface ServiceSheet {
  id: string;
  slug: string;
  unitId: BusinessUnitId;
  name: LocalizedString;
  shortDescription: LocalizedString;
  fullDescription: LocalizedString;
  problemSolved: LocalizedString;
  solutionApproach: LocalizedString;
  benefits: LocalizedList;
  expectedOutcomes: LocalizedList;
  idealClient: LocalizedString;
  useCases: LocalizedList;
  scope: LocalizedString;
  deliverables: LocalizedList;
  included: LocalizedList;
  excluded: LocalizedList;
  startingPriceCop: number;
  pricingUnit: PricingUnit;
  /** Id of the reference tariff line the price comes from (null = custom quote). */
  tariffId: string | null;
  contractModality: ContractModality;
  estimatedDuration: LocalizedString;
  costVariables: LocalizedList;
  externalCosts: LocalizedList;
  paymentTerms: LocalizedString;
  requiresDiscovery: boolean;
  faqs: Array<{ question: LocalizedString; answer: LocalizedString }>;
  complementaryServiceIds: string[];
  ctaLabel: LocalizedString;
}

export interface TariffLine {
  id: string;
  service: LocalizedString;
  fromCop: number;
  unit: Exclude<PricingUnit, "Cotización personalizada">;
  unitIds: BusinessUnitId[];
}

export interface RecurringPlan {
  id: string;
  name: LocalizedString;
  fromCop: number;
  unit: "Por mes";
  includes: LocalizedList;
}

export interface CommercialPackage {
  id: string;
  name: string;
  /** 0 with `customQuote` = "Cotización personalizada". */
  fromCop: number;
  customQuote: boolean;
  focus: LocalizedString;
  unitIds: BusinessUnitId[];
}

export interface ProjectShowcaseItem {
  id: string;
  slug: string;
  name: LocalizedString;
  unitIds: BusinessUnitId[];
  primarySkill: LocalizedString;
  sector: LocalizedString;
  /** Sector key for the filter. */
  sectorId: SectorId;
  isRealClientProject: boolean;
  status: ProjectStatus;
  need: LocalizedString;
  problem: LocalizedString;
  solution: LocalizedString;
  scope: LocalizedString;
  technologies: string[];
  features: LocalizedList;
  deliverables: LocalizedList;
  resultsSummary: LocalizedString;
  coverImage: string;
  coverAlt: LocalizedString;
  liveUrl?: string;
  year: string;
}

export type SectorId = "salud" | "comercio" | "empresas" | "publico" | "educacion" | "cultura" | "profesionales";
