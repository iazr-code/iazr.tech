import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { pageMetadata } from "@/lib/seo/metadata";
import { buildCatalogSchema } from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/seo/json-ld";
import { Footer } from "@/components/footer";
import { PageHeader } from "@/components/site/blocks";
import { PricingNote } from "@/components/site/pricing";
import { ServiceCatalog } from "@/components/site/service-catalog";
import { ServiceConstellation } from "@/components/site/service-constellation";
import { constellationView } from "@/lib/data/views";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getSiteCopy(locale).pages;
  return pageMetadata({ locale, path: "/servicios", title: t.servicesTitle, description: t.servicesLead });
}

export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getSiteCopy(locale);
  return (
    <>
      <JsonLd data={buildCatalogSchema(locale)} />
      <PageHeader locale={locale} crumbs={[{ label: t.nav.services }]} eyebrow="U01 — U09" title={t.pages.servicesTitle} lead={t.pages.servicesLead}>
        <ServiceConstellation locale={locale} {...constellationView(locale)} copy={t.pages.constellation} />
      </PageHeader>
      <section className="section g-ivory !min-h-0 !pt-14">
        <div className="wrap">
          <PricingNote locale={locale} />
          <div className="mt-10">
            <ServiceCatalog locale={locale} />
          </div>
        </div>
      </section>
      <Footer locale={locale} dict={getDictionary(locale)} />
    </>
  );
}
