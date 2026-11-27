import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { pageMetadata } from "@/lib/seo/metadata";
import { faqs } from "@/lib/data/content";
import { siteConfig } from "@/lib/data/site";
import { Footer } from "@/components/footer";
import { FaqJsonLd, FaqList, PageHeader } from "@/components/site/blocks";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getSiteCopy(locale).pages;
  return pageMetadata({ locale, path: "/faq", title: t.faqTitle, description: t.faqLead });
}

export default async function FaqPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getSiteCopy(locale);
  return (
    <>
      <PageHeader locale={locale} crumbs={[{ label: t.pages.faqTitle }]} title={t.pages.faqTitle} lead={t.pages.faqLead} />
      <section className="section g-ivory !min-h-0">
        <div className="wrap grid grid-cols-1 gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <FaqList items={faqs} locale={locale} />
          </div>
          <aside className="lg:col-span-3 lg:col-start-10">
            <p className="font-medium">{locale === "es" ? "¿No encuentras tu pregunta?" : "Can't find your question?"}</p>
            <div className="mt-4 grid gap-3">
              <Link href={`/${locale}/diagnostico`} className="btn btn--primary">
                {t.nav.cta}
              </Link>
              <a href={siteConfig.socials.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn--secondary">
                {t.common.whatsapp}
              </a>
            </div>
          </aside>
        </div>
      </section>
      <Footer locale={locale} dict={getDictionary(locale)} />
      <FaqJsonLd items={faqs} locale={locale} />
    </>
  );
}
