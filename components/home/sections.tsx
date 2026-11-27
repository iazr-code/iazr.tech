import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Building2, GraduationCap, Landmark, Store } from "lucide-react";

import type { Locale } from "@/lib/i18n/config";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { units } from "@/lib/data/units";
import { certificationCount, certifications, education } from "@/lib/data/experience";
import { clientPaths, controlProduct, labModules, type LabModuleStatus } from "@/lib/data/content";
import { commercialPackages, recurringPlans, tariffById } from "@/lib/data/pricingCatalog";
import { serviceById } from "@/lib/data/servicesCatalog";
import { CheckList, SectionHead, StatusPill, UnitCard } from "@/components/site/blocks";
import { Price } from "@/components/site/price";
import { UnitIcon } from "@/components/site/unit-icon";

/** Section 2: academic and technical backing (verifiable figures only). */
export function Authority({ locale }: { locale: Locale }) {
  const t = getSiteCopy(locale).home;
  const issuers = [...new Set(certifications.flatMap((g) => g.credentials.map((c) => c.issuer)))];
  const stats = [
    { value: `${certificationCount}`, label: t.certsLabel },
    { value: `${education.length}`, label: t.degreesLabel },
    { value: "500+", label: t.peopleLabel },
    { value: "7+", label: t.yearsLabel },
  ];
  return (
    <section id="respaldo" className="section g-ivory !min-h-0">
      <div className="wrap grid grid-cols-1 gap-x-6 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHead title={t.authorityTitle} lead={t.authorityLead} />
          <ul className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--r-lg)] border border-border bg-[var(--line)]">
            {stats.map((s) => (
              <li key={s.label} className="bg-[var(--p-bg)] p-5">
                <p className="font-display text-[40px] font-medium leading-none tracking-[-0.03em]">{s.value}</p>
                <p className="mt-2 text-[14px] text-muted-foreground">{s.label}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 flex flex-wrap gap-2">
            {issuers.map((i) => (
              <span key={i} className="status-pill status-pill--outline">
                <BadgeCheck className="size-3.5" aria-hidden="true" />
                {i}
              </span>
            ))}
          </p>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <p className="t-label text-muted-foreground">{t.pillarsTitle}</p>
          <ol className="mt-3 grid gap-3">
            {t.pillars.map((p, i) => (
              <li key={p.title} className="pillar">
                <span className="pillar__num">0{i + 1}</span>
                <span>
                  <span className="block font-display text-[20px] font-medium tracking-[-0.015em]">{p.title}</span>
                  <span className="mt-1 block text-muted-foreground">{p.body}</span>
                </span>
              </li>
            ))}
          </ol>
          <ul className="mt-6 grid gap-2 text-[15px]">
            {education.map((e) => (
              <li key={e.id} className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-border pt-2">
                <span className="font-medium">{e.degree[locale]}</span>
                <span className="text-[14px] text-muted-foreground">
                  {e.institution} · {e.period[locale]}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Section 3: nine needs, each linked to its unit. */
export function Needs({ locale }: { locale: Locale }) {
  const t = getSiteCopy(locale).home;
  return (
    <section id="necesidades" className="section g-white !min-h-0">
      <div className="wrap">
        <SectionHead title={t.needsTitle} lead={t.needsLead} />
        <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {units.map((u) => (
            <li key={u.id} className="flex">
              <Link href={`/${locale}/servicios/${u.slug}`} className="need-card lift">
                <span className="flex items-center gap-2 font-mono text-[13px] text-accent-text">
                  <UnitIcon icon={u.icon} className="size-4" />
                  {u.code}
                </span>
                <span className="mt-3 block font-display text-[20px] font-medium leading-snug tracking-[-0.015em]">{u.pain.title[locale]}</span>
                <span className="mt-2 block text-[15px] text-muted-foreground">{u.pain.body[locale]}</span>
                <span className="mt-auto flex items-center gap-1 pt-4 text-[14px] font-medium">
                  {u.name[locale]}
                  <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Section 4: the nine business units grid. */
export function UnitsGrid({ locale }: { locale: Locale }) {
  const t = getSiteCopy(locale);
  return (
    <section id="unidades" className="section g-ivory !min-h-0">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead title={t.home.unitsTitle} lead={t.home.unitsLead} />
          <Link href={`/${locale}/servicios`} className="btn btn--secondary">
            {t.nav.explore}
          </Link>
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {units.map((u) => (
            <li key={u.id} className="flex">
              <UnitCard unit={u} locale={locale} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The three IA-ZR Control plans with initial and recurring prices from the price list. */
export function ControlPlans({ locale }: { locale: Locale }) {
  const t = getSiteCopy(locale).pages;
  return (
    <ul className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {controlProduct.plans.map((p, i) => {
        const initial = "initialTariff" in p && p.initialTariff ? tariffById(p.initialTariff) : undefined;
        const pack = "initialPackage" in p && p.initialPackage ? commercialPackages.find((x) => x.id === p.initialPackage) : undefined;
        const recurring = recurringPlans.find((r) => r.id === p.recurringPlan);
        return (
          <li key={p.id} className={i === 1 ? "plan-dark plan-dark--featured" : "plan-dark"}>
            <h3 className="font-display text-[22px] font-medium tracking-[-0.02em]">{p.name}</h3>
            <p className="mt-1 text-[15px] text-muted-foreground">{p.for[locale]}</p>
            <dl className="mt-5 grid gap-3 border-t border-border pt-4 text-[15px]">
              <div>
                <dt className="text-[13px] text-muted-foreground">{t.controlInitial}</dt>
                <dd className="font-medium">
                  <Price cop={initial?.fromCop ?? pack?.fromCop ?? 0} unit="Por proyecto" locale={locale} showUnit={false} />
                </dd>
              </div>
              <div>
                <dt className="text-[13px] text-muted-foreground">{t.controlRecurring}</dt>
                <dd className="font-medium">{recurring ? <Price cop={recurring.fromCop} unit="Por mes" locale={locale} /> : null}</dd>
              </div>
            </dl>
            <CheckList items={p.includes[locale]} className="mt-5 text-[15px]" />
          </li>
        );
      })}
    </ul>
  );
}

/** Section 5: the flagship product on Negro Piano. */
export function ControlBlock({ locale }: { locale: Locale }) {
  const t = getSiteCopy(locale).home;
  return (
    <section id="iazr-control" className="section g-night arch-grid !min-h-0">
      <div className="wrap">
        <div className="grid grid-cols-1 gap-x-6 gap-y-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionHead eyebrow={t.controlEyebrow} title={t.controlTitle} lead={t.controlLead} />
          </div>
          <div className="btn-row btn-row--stack lg:col-span-5 lg:justify-end">
            <Link href={`/${locale}/diagnostico?servicio=iazr-control`} className="btn btn--primary">
              {t.controlCta}
            </Link>
            <Link href={`/${locale}/soluciones/iazr-control`} className="btn btn--secondary">
              {t.controlMore}
            </Link>
          </div>
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {controlProduct.modules.map((m) => (
            <li key={m.id} className="module-card">
              <span className="size-2 rounded-full bg-[var(--c-turquesa)]" aria-hidden="true" />
              <span>
                <span className="block font-medium">{m.title[locale]}</span>
                <span className="mt-1 block text-[14px] text-muted-foreground">{m.body[locale]}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <ControlPlans locale={locale} />
        </div>
      </div>
    </section>
  );
}

const PATH_ICON = { pymes: Store, empresas: Building2, publico: Landmark, profesionales: GraduationCap } as const;

/** Section 6: solutions by client type. */
export function ClientPaths({ locale }: { locale: Locale }) {
  const t = getSiteCopy(locale).home;
  return (
    <section id="clientes" className="section g-white !min-h-0">
      <div className="wrap">
        <SectionHead title={t.clientsTitle} lead={t.clientsLead} />
        <ul className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {clientPaths.map((p) => {
            const Icon = PATH_ICON[p.id];
            return (
              <li key={p.id} className="flex">
                <Link href={`/${locale}/soluciones#${p.id}`} className="path-card lift">
                  <Icon className="size-6 text-accent-text" strokeWidth={1.75} aria-hidden="true" />
                  <span className="mt-4 block font-display text-[21px] font-medium tracking-[-0.02em]">{p.title[locale]}</span>
                  <span className="mt-2 block text-[15px] text-muted-foreground">{p.body[locale]}</span>
                  <ul className="mt-4 grid gap-1.5 border-t border-border pt-3 text-[14px]">
                    {p.serviceIds.map((id) => (
                      <li key={id}>{serviceById(id)?.name[locale]}</li>
                    ))}
                  </ul>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export const STATUS_LABEL: Record<LabModuleStatus, "demoLabel" | "simulationLabel" | "conceptLabel" | "productLabel" | "caseLabel"> = {
  demo: "demoLabel",
  simulation: "simulationLabel",
  concept: "conceptLabel",
  product: "productLabel",
  case: "caseLabel",
};

/** Section 8: the innovation lab teaser on Negro Piano. */
export function LabTeaser({ locale }: { locale: Locale }) {
  const t = getSiteCopy(locale);
  const featured = labModules.filter((m) => ["asesor", "cotizador", "seguridad", "nfc", "roi", "evaluaciones"].includes(m.id));
  return (
    <section id="lab" className="section g-night !min-h-0">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead eyebrow="IAZR Lab" title={t.home.labTitle} lead={t.home.labLead} />
          <Link href={`/${locale}/lab`} className="btn btn--primary">
            {t.nav.resources}
          </Link>
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((m) => (
            <li key={m.id} className="flex">
              <Link href={`/${locale}/lab#${m.id}`} className="lab-card lift">
                <StatusPill label={t.common[STATUS_LABEL[m.status]]} tone={m.status === "demo" || m.status === "product" ? "accent" : "outline"} />
                <span className="mt-4 block font-display text-[20px] font-medium tracking-[-0.015em]">{m.title[locale]}</span>
                <span className="mt-2 block text-[15px] text-muted-foreground">{m.body[locale]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

