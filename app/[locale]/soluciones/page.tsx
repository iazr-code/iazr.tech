import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { pageMetadata } from "@/lib/seo/metadata";
import { clientPaths } from "@/lib/data/content";
import { commercialPackages } from "@/lib/data/pricingCatalog";
import { serviceById } from "@/lib/data/servicesCatalog";
import { units } from "@/lib/data/units";
import { Footer } from "@/components/footer";
import { PageHeader, SectionHead, ServiceCard } from "@/components/site/blocks";
import { PackagesGrid, PricingNote } from "@/components/site/pricing";
import { Price } from "@/components/site/price";
import { UnitIcon } from "@/components/site/unit-icon";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getSiteCopy(locale).pages;
  return pageMetadata({ locale, path: "/soluciones", title: t.solutionsTitle, description: t.solutionsLead });
}

export default async function SolutionsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getSiteCopy(locale);
  return (
    <>
      <PageHeader locale={locale} crumbs={[{ label: t.nav.solutions }]} title={t.pages.solutionsTitle} lead={t.pages.solutionsLead}>
        <Link href={`/${locale}/soluciones/iazr-control`} className="btn btn--primary">
          IA-ZR Control
        </Link>
      </PageHeader>

      {clientPaths.map((path, i) => {
        const pack = commercialPackages.find((p) => p.id === path.packageId);
        return (
          <section key={path.id} id={path.id} className={`section ${i % 2 ? "g-white" : "g-ivory"} !min-h-0 scroll-mt-[var(--nav)]`}>
            <div className="wrap grid grid-cols-1 gap-x-6 gap-y-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="font-mono text-[13px] text-accent-text">0{i + 1}</p>
                <h2 className="t-h2 mt-2">{path.title[locale]}</h2>
                <p className="t-lead mt-4">{path.body[locale]}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {path.unitIds.map((id) => {
                    const u = units.find((x) => x.id === id)!;
                    return (
                      <li key={id}>
                        <Link href={`/${locale}/servicios/${u.slug}`} className="status-pill status-pill--outline">
                          <UnitIcon icon={u.icon} className="size-3.5" />
                          {u.code} · {u.name[locale]}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                {pack ? (
                  <p className="mt-6 rounded-[var(--r-lg)] border border-border p-4 text-[15px]">
                    <span className="block text-[13px] text-muted-foreground">{locale === "es" ? "Paquete sugerido" : "Suggested package"}</span>
                    <span className="mt-1 block font-medium">{pack.name}</span>
                    <span className="block text-[14px]">{pack.customQuote ? t.common.customQuote : <Price cop={pack.fromCop} unit="Por proyecto" locale={locale} showUnit={false} />}</span>
                  </p>
                ) : null}
              </div>
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
                {path.serviceIds.map((id) => {
                  const s = serviceById(id);
                  return s ? (
                    <li key={id} className="flex">
                      <ServiceCard service={s} locale={locale} />
                    </li>
                  ) : null;
                })}
              </ul>
            </div>
          </section>
        );
      })}

      <section className="section g-night !min-h-0">
        <div className="wrap">
          <SectionHead title={t.pages.pricingPackages} />
          <div className="mt-8">
            <PackagesGrid locale={locale} />
          </div>
          <div className="mt-6">
            <PricingNote locale={locale} />
          </div>
        </div>
      </section>
      <Footer locale={locale} dict={getDictionary(locale)} />
    </>
  );
}
