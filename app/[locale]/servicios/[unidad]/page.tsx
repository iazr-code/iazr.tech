import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { pageMetadata } from "@/lib/seo/metadata";
import { units, isUnitId } from "@/lib/data/units";
import { servicesByUnit } from "@/lib/data/servicesCatalog";
import { projectsCatalog } from "@/lib/data/projectsCatalog";
import { Footer } from "@/components/footer";
import { CheckList, PageHeader, SectionHead, ServiceCard } from "@/components/site/blocks";
import { PricingNote } from "@/components/site/pricing";
import { ProjectShowcase } from "@/components/site/project-showcase";
import { UnitIcon } from "@/components/site/unit-icon";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.flatMap((locale) => units.map((u) => ({ locale, unidad: u.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; unidad: string }> }): Promise<Metadata> {
  const { locale, unidad } = await params;
  if (!isLocale(locale) || !isUnitId(unidad)) return {};
  const unit = units.find((u) => u.id === unidad)!;
  return pageMetadata({ locale, path: `/servicios/${unit.slug}`, title: `${unit.code} · ${unit.name[locale]}`, description: unit.objective[locale] });
}

export default async function UnitPage({ params }: { params: Promise<{ locale: string; unidad: string }> }) {
  const { locale, unidad } = await params;
  if (!isLocale(locale) || !isUnitId(unidad)) notFound();
  const t = getSiteCopy(locale);
  const unit = units.find((u) => u.id === unidad)!;
  const list = servicesByUnit(unit.id);
  const cases = projectsCatalog.filter((p) => p.unitIds.includes(unit.id));

  return (
    <>
      <PageHeader
        locale={locale}
        crumbs={[{ label: t.nav.services, href: `/${locale}/servicios` }, { label: unit.name[locale] }]}
        eyebrow={`${unit.code} · ${unit.commercialName}`}
        title={unit.name[locale]}
        lead={unit.objective[locale]}
      >
        <div className="btn-row btn-row--stack">
          <Link href={`/${locale}/diagnostico?servicio=${list[0]?.id ?? "otro"}`} className="btn btn--primary">
            {t.nav.cta}
          </Link>
          <Link href={`/${locale}/lab#cotizador`} className="btn btn--secondary">
            {locale === "es" ? "Usar el cotizador" : "Use the quote builder"}
          </Link>
        </div>
      </PageHeader>

      <section className="section g-ivory !min-h-0 !pt-14">
        <div className="wrap grid grid-cols-1 gap-x-6 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <span className="unit-card__icon">
              <UnitIcon icon={unit.icon} />
            </span>
            <p className="mt-5 text-[17px]">{unit.summary[locale]}</p>
            <h2 className="t-label mt-8 text-muted-foreground">{t.pages.unitSectors}</h2>
            <CheckList items={unit.sectors[locale]} kind="dot" className="mt-3" />
            {unit.scopeNote ? (
              <div className="mt-8 rounded-[var(--r-lg)] border border-border p-5">
                <h2 className="t-label text-muted-foreground">{t.pages.unitScope}</h2>
                <p className="mt-2 text-[15px]">{unit.scopeNote[locale]}</p>
              </div>
            ) : null}
          </div>
          <div className="lg:col-span-8">
            <SectionHead title={t.pages.unitServices} />
            <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {list.map((s) => (
                <li key={s.id} className="flex">
                  <ServiceCard service={s} locale={locale} />
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <PricingNote locale={locale} />
            </div>
          </div>
        </div>
      </section>

      <section className="section g-white !min-h-0">
        <div className="wrap">
          <SectionHead title={t.pages.unitCases} />
          <div className="mt-8">
            <ProjectShowcase projects={cases} locale={locale} initialUnit={unit.id} />
          </div>
        </div>
      </section>
      <Footer locale={locale} dict={getDictionary(locale)} />
    </>
  );
}
