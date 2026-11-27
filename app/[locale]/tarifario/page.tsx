import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { pageMetadata } from "@/lib/seo/metadata";
import { buildCatalogSchema } from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/seo/json-ld";
import { Footer } from "@/components/footer";
import { PageHeader, SectionHead } from "@/components/site/blocks";
import { PackagesGrid, PlansGrid, PricingNote, TariffTable } from "@/components/site/pricing";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getSiteCopy(locale).pages;
  return pageMetadata({ locale, path: "/tarifario", title: t.pricingTitle, description: t.pricingLead });
}

export default async function PricingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getSiteCopy(locale);
  return (
    <>
      <PageHeader locale={locale} crumbs={[{ label: t.pages.pricingTitle }]} title={t.pages.pricingTitle} lead={t.pages.pricingLead}>
        <div className="btn-row btn-row--stack">
          <Link href={`/${locale}/lab#cotizador`} className="btn btn--primary">
            {locale === "es" ? "Armar una cotización" : "Build a quote"}
          </Link>
          <Link href={`/${locale}/diagnostico`} className="btn btn--secondary">
            {t.nav.cta}
          </Link>
        </div>
      </PageHeader>
      <section id="paquetes" className="section g-ivory !min-h-0 scroll-mt-[var(--nav)]">
        <div className="wrap">
          <PricingNote locale={locale} />
          <SectionHead title={t.pages.pricingPackages} className="mt-12" />
          <div className="mt-8">
            <PackagesGrid locale={locale} />
          </div>
        </div>
      </section>
      <section id="planes" className="section g-night !min-h-0 scroll-mt-[var(--nav)]">
        <div className="wrap">
          <SectionHead title={t.pages.pricingPlans} />
          <div className="mt-8">
            <PlansGrid locale={locale} />
          </div>
        </div>
      </section>
      <section id="lineas" className="section g-white !min-h-0 scroll-mt-[var(--nav)]">
        <div className="wrap">
          <SectionHead title={t.pages.pricingLines} lead={t.common.priceNoteShort} />
          <div className="mt-8">
            <TariffTable locale={locale} />
          </div>
          <div className="mt-8">
            <PricingNote locale={locale} />
          </div>
        </div>
      </section>
      <Footer locale={locale} dict={getDictionary(locale)} />
      <JsonLd data={buildCatalogSchema(locale)} />
    </>
  );
}
