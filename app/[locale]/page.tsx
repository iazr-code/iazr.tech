import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { isLocale, locales, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { buildJsonLdGraph } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { projectsCatalog } from "@/lib/data/projectsCatalog";
import { faqs } from "@/lib/data/content";
import { JsonLd } from "@/components/seo/json-ld";
import { Footer } from "@/components/footer";
import { Hero } from "@/components/home/hero";
import { Founder } from "@/components/home/founder";
import { Authority, ClientPaths, ControlBlock, LabTeaser, Needs, UnitsGrid } from "@/components/home/sections";
import { FaqJsonLd, FaqList, SectionHead } from "@/components/site/blocks";
import { MethodSteps, PackagesGrid, PricingNote } from "@/components/site/pricing";
import { ProjectShowcase } from "@/components/site/project-showcase";
import { Diagnosis } from "@/components/site/diagnosis";

/**
 * Home per locale (SSG), twelve sections: hero, backing, needs, nine units,
 * IA-ZR Control, client paths, projects, lab, method, pricing, founder, and
 * FAQ with the diagnosis form. Consecutive sections never share a ground.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return pageMetadata({ locale, path: "", title: dict.meta.title, description: dict.meta.description, absoluteTitle: true });
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const dict = getDictionary(locale);
  const t = getSiteCopy(locale);
  const featured = [
    ...projectsCatalog.filter((p) => p.isRealClientProject).slice(0, 3),
    ...projectsCatalog.filter((p) => !p.isRealClientProject && p.status === "Caso demostrativo").slice(0, 3),
  ];
  const ordered = [...featured, ...projectsCatalog.filter((p) => !featured.includes(p))];
  const homeFaqs = faqs.slice(0, 6);

  return (
    <>
      <JsonLd data={buildJsonLdGraph(locale)} />
      <FaqJsonLd items={homeFaqs} locale={locale} />
      <Hero dict={dict} locale={locale} />
      <Authority locale={locale} />
      <Needs locale={locale} />
      <UnitsGrid locale={locale} />
      <ControlBlock locale={locale} />
      <ClientPaths locale={locale} />

      <section id="proyectos" className="section g-ivory !min-h-0">
        <div className="wrap">
          <SectionHead title={t.home.projectsTitle} lead={t.home.projectsLead} />
          <div className="mt-8">
            <ProjectShowcase projects={ordered} locale={locale} limit={6} />
          </div>
        </div>
      </section>

      <LabTeaser locale={locale} />

      <section id="metodologia" className="section g-white !min-h-0">
        <div className="wrap">
          <SectionHead title={t.home.methodTitle} lead={t.home.methodLead} />
          <div className="mt-10">
            <MethodSteps locale={locale} />
          </div>
        </div>
      </section>

      <section id="tarifario" className="section g-ivory !min-h-0">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead title={t.home.pricingTitle} lead={t.home.pricingLead} />
            <Link href={`/${locale}/tarifario`} className="btn btn--secondary">
              {t.home.pricingCta}
            </Link>
          </div>
          <div className="mt-10">
            <PackagesGrid locale={locale} />
          </div>
          <div className="mt-6">
            <PricingNote locale={locale} />
          </div>
        </div>
      </section>

      <Founder dict={dict} locale={locale} />

      <section id="contacto" className="section g-white !min-h-0">
        <div className="wrap grid grid-cols-1 gap-x-6 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHead title={t.home.faqTitle} />
            <div className="mt-6">
              <FaqList items={homeFaqs} locale={locale} />
            </div>
            <Link href={`/${locale}/faq`} className="link mt-6">
              {t.common.viewAll}
            </Link>
          </div>
          <div className="lg:col-span-7">
            <div className="form-shell p-8 max-sm:p-5">
              <SectionHead title={t.home.contactTitle} lead={t.home.contactLead} />
              <div className="mt-6">
                <Diagnosis locale={locale} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer locale={locale} dict={dict} />
    </>
  );
}
