import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

import { isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { pageMetadata } from "@/lib/seo/metadata";
import { allies, capabilities, commercialModels, workPrinciples } from "@/lib/data/content";
import { units } from "@/lib/data/units";
import { Footer } from "@/components/footer";
import { PageHeader, SectionHead } from "@/components/site/blocks";
import { PORTRAIT_SRC } from "@/components/home/founder";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getSiteCopy(locale).pages;
  return pageMetadata({ locale, path: "/nosotros", title: t.aboutTitle, description: t.aboutLead });
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getSiteCopy(locale);
  const es = locale === "es";
  return (
    <>
      <PageHeader locale={locale} crumbs={[{ label: t.nav.about }]} eyebrow="IA-ZR — Soluciones Digitales Inteligentes" title={t.pages.aboutTitle} lead={t.pages.aboutLead}>
        <div className="btn-row btn-row--stack">
          <Link href={`/${locale}/diagnostico`} className="btn btn--primary">
            {t.nav.cta}
          </Link>
          <Link href={`/${locale}/servicios`} className="btn btn--secondary">
            {t.nav.explore}
          </Link>
        </div>
      </PageHeader>

      <section className="section g-ivory !min-h-0">
        <div className="wrap">
          <SectionHead title={es ? "Cinco capacidades, nueve unidades" : "Five capabilities, nine units"} lead={t.home.unitsLead} />
          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {capabilities.map((c, i) => (
              <li key={c.title.es} className="pillar">
                <span className="pillar__num">0{i + 1}</span>
                <h3 className="mt-4 font-display text-[19px] font-medium leading-snug tracking-[-0.015em]">{c.title[locale]}</h3>
                <p className="mt-2 text-[15px] text-muted-foreground">{c.body[locale]}</p>
                <p className="mt-auto flex flex-wrap gap-1.5 pt-4">
                  {c.unitIds.map((id) => {
                    const u = units.find((x) => x.id === id)!;
                    return (
                      <Link key={id} href={`/${locale}/servicios/${u.slug}`} className="font-mono text-[13px] text-accent-text hover:underline" title={u.name[locale]}>
                        {u.code}
                      </Link>
                    );
                  })}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section g-night !min-h-0">
        <div className="wrap">
          <SectionHead title={t.pages.aboutCommercial} />
          <ul className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {commercialModels.map((m) => (
              <li key={m.id}>
                <Link href={`/${locale}${m.href}`} className="path-card lift">
                  <span className="font-mono text-[13px] text-[var(--c-turquesa)]">{es ? "Modalidad" : "Model"} {m.id}</span>
                  <span className="mt-3 block font-display text-[22px] font-medium leading-tight tracking-[-0.02em]">{m.title[locale]}</span>
                  <span className="mt-3 block text-[15px] text-muted-foreground">{m.body[locale]}</span>
                  <span className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4 text-[14px]">
                    {m.charge[locale]}
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section g-white !min-h-0">
        <div className="wrap grid grid-cols-1 gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHead title={t.pages.aboutModel} />
            <ul className="mt-6 grid gap-5">
              {workPrinciples.map((w) => (
                <li key={w.title.es} className="border-t border-border pt-4">
                  <h3 className="font-medium">{w.title[locale]}</h3>
                  <p className="mt-1 text-[15px] text-muted-foreground">{w.body[locale]}</p>
                </li>
              ))}
            </ul>
            <Link href={`/${locale}/metodologia`} className="link mt-6 inline-flex">
              {t.pages.methodPageTitle}
            </Link>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <div className="grid grid-cols-[96px_1fr] items-center gap-5 rounded-[var(--r-lg)] border border-border p-5">
              <span className="relative block size-24 overflow-hidden rounded-full">
                <Image src={PORTRAIT_SRC} alt="Iván Andrés Zúñiga Romo" fill sizes="96px" className="object-cover" />
              </span>
              <span>
                <span className="block font-medium">Iván Andrés Zúñiga Romo</span>
                <span className="block text-[14px] text-muted-foreground">{t.founder.eyebrow}</span>
                <Link href={`/${locale}/fundador`} className="link mt-2 inline-flex text-[14px]">
                  {t.home.founderCta}
                </Link>
              </span>
            </div>
            <p className="mt-6 text-[15px] text-muted-foreground">{t.founder.relation}</p>
            <h3 className="t-label mt-8 text-muted-foreground">{es ? "Aliados por proyecto" : "Project partners"}</h3>
            <p className="mt-2 text-[15px]">{allies[locale]}</p>
          </div>
        </div>
      </section>
      <Footer locale={locale} dict={getDictionary(locale)} />
    </>
  );
}
