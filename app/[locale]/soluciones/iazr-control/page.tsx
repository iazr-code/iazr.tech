import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { pageMetadata } from "@/lib/seo/metadata";
import { controlProduct } from "@/lib/data/content";
import { Footer } from "@/components/footer";
import { CheckList, PageHeader, SectionHead, StatusPill } from "@/components/site/blocks";
import { ControlPlans } from "@/components/home/sections";
import { PricingNote } from "@/components/site/pricing";
import { FlowSection } from "@/components/home/flow";
import { NfcCard } from "@/components/home/nfc-card";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getSiteCopy(locale).home;
  return pageMetadata({ locale, path: "/soluciones/iazr-control", title: "IA-ZR Control", description: t.controlLead });
}

export default async function ControlPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getSiteCopy(locale);
  const dict = getDictionary(locale);
  return (
    <>
      <PageHeader
        locale={locale}
        crumbs={[{ label: t.nav.solutions, href: `/${locale}/soluciones` }, { label: "IA-ZR Control" }]}
        eyebrow={t.home.controlEyebrow}
        title={t.pages.controlTitle}
        lead={t.home.controlLead}
      >
        <div className="btn-row btn-row--stack">
          <Link href={`/${locale}/diagnostico?servicio=iazr-control`} className="btn btn--primary">
            {t.home.controlCta}
          </Link>
          <Link href={`/${locale}/lab#roi`} className="btn btn--secondary">
            {locale === "es" ? "Calcular el retorno" : "Work out the return"}
          </Link>
        </div>
      </PageHeader>

      <section className="section g-ivory !min-h-0 !pt-14">
        <div className="wrap">
          <SectionHead title={t.pages.controlModules} />
          <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {controlProduct.modules.map((m) => (
              <li key={m.id} className="module-card module-card--light">
                <span className="size-2 rounded-full bg-[var(--c-turquesa)]" aria-hidden="true" />
                <span>
                  <span className="block font-medium">{m.title[locale]}</span>
                  <span className="mt-1 block text-[14px] text-muted-foreground">{m.body[locale]}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section g-night !min-h-0">
        <div className="wrap">
          <SectionHead title={t.pages.controlPlans} />
          <div className="mt-8">
            <ControlPlans locale={locale} />
          </div>
          <div className="mt-6">
            <PricingNote locale={locale} />
          </div>
        </div>
      </section>

      <section className="section g-white !min-h-0">
        <div className="wrap grid grid-cols-1 gap-x-6 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionHead title={t.pages.controlRequirements} />
            <CheckList items={controlProduct.requirements[locale]} className="mt-6" />
            <h3 className="t-label mt-8 text-muted-foreground">{t.pages.sheetExternal}</h3>
            <CheckList items={controlProduct.thirdParty[locale]} kind="dash" className="mt-3" />
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <NfcCard t={dict.tracks.nfc} />
          </div>
        </div>
      </section>

      <FlowSection t={dict.flow} />

      <section className="section g-ivory !min-h-0">
        <div className="wrap grid grid-cols-1 gap-x-6 gap-y-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <StatusPill label={controlProduct.portal.status[locale]} tone="outline" />
            <h2 className="t-h2 mt-4">{t.pages.controlPortal}</h2>
            <p className="t-lead mt-4">{controlProduct.portal.body[locale]}</p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <CheckList items={controlProduct.portal.points[locale]} kind="dot" />
          </div>
        </div>
      </section>
      <Footer locale={locale} dict={dict} />
    </>
  );
}
