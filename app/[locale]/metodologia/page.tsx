import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { pageMetadata } from "@/lib/seo/metadata";
import { commercialModels, workPrinciples } from "@/lib/data/content";
import { Footer } from "@/components/footer";
import { PageHeader, SectionHead } from "@/components/site/blocks";
import { MethodSteps } from "@/components/site/pricing";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getSiteCopy(locale).pages;
  return pageMetadata({ locale, path: "/metodologia", title: t.methodPageTitle, description: t.methodPageLead });
}

export default async function MethodPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getSiteCopy(locale);
  const es = locale === "es";
  return (
    <>
      <PageHeader locale={locale} crumbs={[{ label: t.pages.methodPageTitle }]} title={t.home.methodTitle} lead={t.pages.methodPageLead} />
      <section className="section g-ivory !min-h-0">
        <div className="wrap">
          <MethodSteps locale={locale} />
        </div>
      </section>
      <section className="section g-white !min-h-0">
        <div className="wrap grid grid-cols-1 gap-x-10 gap-y-10 lg:grid-cols-2">
          <div>
            <SectionHead title={es ? "Reglas de trabajo" : "Working rules"} />
            <ul className="mt-6 grid gap-5">
              {workPrinciples.map((w) => (
                <li key={w.title.es} className="border-t border-border pt-4">
                  <h3 className="font-medium">{w.title[locale]}</h3>
                  <p className="mt-1 text-[15px] text-muted-foreground">{w.body[locale]}</p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <SectionHead title={t.pages.aboutCommercial} />
            <ul className="mt-6 grid gap-5">
              {commercialModels.map((m) => (
                <li key={m.id} className="border-t border-border pt-4">
                  <h3 className="font-medium">
                    <span className="font-mono text-[13px] text-accent-text">{m.id} · </span>
                    {m.title[locale]}
                  </h3>
                  <p className="mt-1 text-[15px] text-muted-foreground">{m.charge[locale]}</p>
                </li>
              ))}
            </ul>
            <div className="btn-row btn-row--stack mt-8">
              <Link href={`/${locale}/diagnostico`} className="btn btn--primary">
                {t.nav.cta}
              </Link>
              <Link href={`/${locale}/tarifario`} className="btn btn--secondary">
                {t.home.pricingCta}
              </Link>
            </div>
          </div>
        </div>
      </section>
      <Footer locale={locale} dict={getDictionary(locale)} />
    </>
  );
}
