import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

import { isLocale, locales, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { buildJsonLdGraph } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { projectsCatalog } from "@/lib/data/projectsCatalog";
import { faqs, methodology } from "@/lib/data/content";
import { tariffById } from "@/lib/data/pricingCatalog";
import { diagnosticView, quickQuoteUnits, unitMatrixViews } from "@/lib/data/views";
import { siteConfig } from "@/lib/data/site";
import { JsonLd } from "@/components/seo/json-ld";
import { Footer } from "@/components/footer";
import { Hero } from "@/components/home/hero";
import { Founder } from "@/components/home/founder";
import { Studio } from "@/components/home/studio";
import { UnitsMatrix } from "@/components/home/units-matrix";
import { MethodTimeline } from "@/components/home/method-timeline";
import { SwipeDiagnostic } from "@/components/home/swipe-diagnostic";
import { FaqJsonLd, FaqList, SectionHead } from "@/components/site/blocks";
import { PackagesGrid, PricingNote } from "@/components/site/pricing";
import { ProjectShowcase } from "@/components/site/project-showcase";
import { SocialTile } from "@/components/site/social-tile";

/**
 * Home per locale (SSG), visual first: the 3D hero, the live studio (five
 * working demos), the nine-unit matrix, the project showcase, the interactive
 * method, packages, the founder, the express check (six swipeable cards that
 * end in a priced digital route) and a short FAQ with the diagnosis CTA. The
 * full depth lives on the unit, service and project sheets. Consecutive
 * sections never share a ground.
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
  const h = t.home;
  // Three real projects and three reference cases lead the showcase.
  const featured = [
    ...projectsCatalog.filter((p) => p.isRealClientProject).slice(0, 3),
    ...projectsCatalog.filter((p) => !p.isRealClientProject && p.status === "Caso demostrativo").slice(0, 3),
  ];
  const ordered = [...featured, ...projectsCatalog.filter((p) => !featured.includes(p))];
  const homeFaqs = faqs.slice(0, 5);
  const status = (label: string, accent: boolean) => ({ label, accent });

  return (
    <>
      <JsonLd data={buildJsonLdGraph(locale)} />
      <FaqJsonLd items={homeFaqs} locale={locale} />
      <Hero locale={locale} />

      <section id="estudio" className="section g-engine !min-h-0 scroll-mt-[var(--nav)]">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead eyebrow={h.studioEyebrow} title={h.studioTitle} lead={h.studioLead} />
            <Link href={`/${locale}/lab`} className="btn btn--secondary">
              {h.studioLab}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-10">
            <Studio
              locale={locale}
              labels={{
                tabsLabel: h.studioTitle,
                tabs: h.studioTabs,
                status: {
                  nfc: status(t.common.productLabel, true),
                  agent: status(t.common.demoLabel, true),
                  security: status(t.common.demoLabel, true),
                  bi: status(t.common.simulationLabel, false),
                  quote: status(t.common.demoLabel, true),
                },
              }}
              sandbox={dict.tracks.sandbox}
              nfc={{ cardCop: tariffById("tarjeta-nfc")?.fromCop ?? 0, kitCop: tariffById("kit-nfc-qr")?.fromCop ?? 0 }}
              quote={quickQuoteUnits(locale)}
              quoteLabels={{ ...h.quick, from: t.common.from, currency: t.nav.currency }}
            />
          </div>
        </div>
      </section>

      <section id="unidades" className="section g-ivory !min-h-0">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead title={h.matrixTitle} lead={h.matrixLead} />
            <Link href={`/${locale}/servicios`} className="btn btn--secondary">
              {t.nav.explore}
            </Link>
          </div>
          <div className="mt-10">
            <UnitsMatrix locale={locale} units={unitMatrixViews(locale)} labels={{ quick: h.matrixQuick, key: h.matrixKey, all: h.matrixAll }} />
          </div>
        </div>
      </section>

      <section id="proyectos" className="section g-white !min-h-0">
        <div className="wrap">
          <SectionHead title={h.projectsTitle} lead={h.projectsLead} />
          <div className="mt-8">
            <ProjectShowcase projects={ordered} locale={locale} limit={6} />
          </div>
        </div>
      </section>

      <section id="metodologia" className="section g-ivory !min-h-0">
        <div className="wrap">
          <SectionHead title={h.methodTitle} lead={h.methodLead} />
          <div className="mt-10">
            <MethodTimeline
              phases={methodology.map((m) => ({ id: m.id, title: m.title[locale], body: m.body[locale], deliverable: m.deliverable[locale] }))}
              labels={{ step: h.methodStep, deliverable: h.methodDeliverable, tabs: h.methodTitle }}
            />
          </div>
        </div>
      </section>

      <section id="tarifario" className="section g-night !min-h-0">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead title={h.pricingTitle} lead={h.pricingLead} />
            <div className="btn-row">
              <Link href={`/${locale}/tarifario`} className="btn btn--secondary">
                {h.pricingCta}
              </Link>
              <Link href={`/${locale}/lab#cotizador`} className="btn btn--secondary">
                {h.pricingLab}
              </Link>
            </div>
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

      <section id="diagnostico-express" className="section g-night !min-h-0 scroll-mt-[var(--nav)]">
        <div className="wrap grid grid-cols-1 items-center gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHead eyebrow={h.diagnosticEyebrow} title={h.diagnosticTitle} lead={h.diagnosticLead} />
          </div>
          <div className="lg:col-span-7">
            <SwipeDiagnostic locale={locale} questions={diagnosticView(locale)} copy={h.diagnostic} whatsapp={siteConfig.socials.whatsapp} />
          </div>
        </div>
      </section>

      <section id="contacto" className="section g-white !min-h-0">
        <div className="wrap grid grid-cols-1 gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHead title={h.faqTitle} />
            <div className="mt-6">
              <FaqList items={homeFaqs} locale={locale} />
            </div>
            <Link href={`/${locale}/faq`} className="link mt-6">
              {t.common.viewAll}
            </Link>
          </div>
          <div className="lg:col-span-5">
            <div className="cta-panel g-night">
              <h2 className="t-h3">{h.ctaTitle}</h2>
              <p className="mt-3 text-muted-foreground">{h.contactLead}</p>
              <div className="mt-6 grid gap-3">
                <Link href={`/${locale}/diagnostico`} className="btn btn--primary">
                  {t.nav.cta}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
                <a href={siteConfig.socials.whatsapp} target="_blank" rel="noopener noreferrer" className="cta-panel__channel">
                  <SocialTile name="whatsapp" />
                  <span>
                    <span className="block font-medium">{h.ctaWhatsapp}</span>
                    <span className="block text-[13px] text-muted-foreground">{siteConfig.author.whatsappDisplay}</span>
                  </span>
                </a>
                <a href={siteConfig.socials.email} className="cta-panel__channel">
                  <SocialTile name="email" />
                  <span>
                    <span className="block font-medium">{h.ctaEmail}</span>
                    <span className="block text-[13px] text-muted-foreground">{siteConfig.author.email}</span>
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer locale={locale} dict={dict} />
    </>
  );
}
