import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { pageMetadata } from "@/lib/seo/metadata";
import { buildServiceSchema as buildServiceSheetSchema } from "@/lib/seo/json-ld";
import { getService, serviceById, services } from "@/lib/data/servicesCatalog";
import { unitById } from "@/lib/data/units";
import { pricingUnitLabel, pricingNote } from "@/lib/data/pricingCatalog";
import { JsonLd } from "@/components/seo/json-ld";
import { Footer } from "@/components/footer";
import { CheckList, FaqList, PageHeader, ServiceCard } from "@/components/site/blocks";
import { CurrencySwitch, Price } from "@/components/site/price";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.flatMap((locale) => services.map((s) => ({ locale, unidad: s.unitId, slug: s.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; unidad: string; slug: string }> }): Promise<Metadata> {
  const { locale, unidad, slug } = await params;
  if (!isLocale(locale)) return {};
  const s = getService(unidad, slug);
  if (!s) return {};
  return pageMetadata({ locale, path: `/servicios/${s.unitId}/${s.slug}`, title: s.name[locale], description: s.shortDescription[locale] });
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="sheet-block">
      <h2 className="font-display text-[20px] font-medium tracking-[-0.015em]">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export default async function ServicePage({ params }: { params: Promise<{ locale: string; unidad: string; slug: string }> }) {
  const { locale, unidad, slug } = await params;
  if (!isLocale(locale)) notFound();
  const s = getService(unidad, slug);
  if (!s) notFound();
  const t = getSiteCopy(locale);
  const p = t.pages;
  const unit = unitById(s.unitId);
  const complementary = s.complementaryServiceIds.map((id) => serviceById(id)).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const modality: Record<string, { es: string; en: string }> = {
    Proyecto: { es: "Por proyecto", en: "Per project" },
    Recurrente: { es: "Recurrente (mensual)", en: "Recurring (monthly)" },
    Producto: { es: "Producto", en: "Product" },
    Horas: { es: "Por horas", en: "Hourly" },
  };

  return (
    <>
      <JsonLd data={buildServiceSheetSchema(locale, s)} />
      <PageHeader
        locale={locale}
        crumbs={[
          { label: t.nav.services, href: `/${locale}/servicios` },
          { label: unit.name[locale], href: `/${locale}/servicios/${unit.slug}` },
          { label: s.name[locale] },
        ]}
        eyebrow={`${unit.code} · ${unit.name[locale]}`}
        title={s.name[locale]}
        lead={s.fullDescription[locale]}
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <p className="text-[22px] font-medium">
            <Price cop={s.startingPriceCop} unit={s.pricingUnit} locale={locale} />
          </p>
          <CurrencySwitch label={t.nav.currency} />
        </div>
        <div className="btn-row btn-row--stack mt-6">
          <Link href={`/${locale}/diagnostico?servicio=${encodeURIComponent(s.id)}`} className="btn btn--primary">
            {s.ctaLabel[locale]}
          </Link>
          <Link href={`/${locale}/lab#cotizador`} className="btn btn--secondary">
            {p.sheetQuote}
          </Link>
        </div>
      </PageHeader>

      <div className="section g-ivory !min-h-0 !pt-14">
        <div className="wrap grid grid-cols-1 gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="grid gap-8 lg:col-span-8">
            <Block title={p.sheetProblem}>
              <p>{s.problemSolved[locale]}</p>
            </Block>
            <Block title={p.sheetApproach}>
              <p>{s.solutionApproach[locale]}</p>
            </Block>
            <div className="grid gap-8 md:grid-cols-2">
              <Block title={p.sheetBenefits}>
                <CheckList items={s.benefits[locale]} />
              </Block>
              <Block title={p.sheetOutcomes}>
                <CheckList items={s.expectedOutcomes[locale]} kind="dot" />
              </Block>
            </div>
            <div className="grid gap-8 md:grid-cols-2">
              <Block title={p.sheetIdeal}>
                <p>{s.idealClient[locale]}</p>
              </Block>
              <Block title={p.sheetUseCases}>
                <CheckList items={s.useCases[locale]} kind="dot" />
              </Block>
            </div>
            <Block title={p.sheetScope}>
              <p>{s.scope[locale]}</p>
            </Block>
            <Block title={p.sheetDeliverables}>
              <CheckList items={s.deliverables[locale]} />
            </Block>
            <div className="grid gap-8 md:grid-cols-2">
              <Block title={p.sheetIncluded}>
                <CheckList items={s.included[locale]} />
              </Block>
              <Block title={p.sheetExcluded}>
                <CheckList items={s.excluded[locale]} kind="dash" />
              </Block>
            </div>
            <Block title={p.sheetFaq}>
              <FaqList items={s.faqs.map((f) => ({ q: f.question, a: f.answer }))} locale={locale} />
            </Block>
          </div>

          <aside className="lg:col-span-4">
            <div className="sheet-aside">
              <dl className="grid gap-4 text-[15px]">
                <div>
                  <dt className="text-[13px] text-muted-foreground">{t.common.from}</dt>
                  <dd className="text-[18px] font-medium">
                    <Price cop={s.startingPriceCop} unit={s.pricingUnit} locale={locale} from={false} showUnit={false} />
                  </dd>
                </div>
                <div>
                  <dt className="text-[13px] text-muted-foreground">{t.common.perUnit}</dt>
                  <dd>{pricingUnitLabel[s.pricingUnit][locale]}</dd>
                </div>
                <div>
                  <dt className="text-[13px] text-muted-foreground">{p.sheetModality}</dt>
                  <dd>{modality[s.contractModality][locale]}</dd>
                </div>
                <div>
                  <dt className="text-[13px] text-muted-foreground">{p.sheetDuration}</dt>
                  <dd>{s.estimatedDuration[locale]}</dd>
                </div>
                <div>
                  <dt className="text-[13px] text-muted-foreground">{t.common.status}</dt>
                  <dd>{s.requiresDiscovery ? t.common.requiresDiscovery : t.common.noDiscovery}</dd>
                </div>
              </dl>
              <h2 className="t-label mt-6 text-muted-foreground">{p.sheetVariables}</h2>
              <CheckList items={s.costVariables[locale]} kind="dot" className="mt-2 text-[14px]" />
              <h2 className="t-label mt-6 text-muted-foreground">{p.sheetExternal}</h2>
              <CheckList items={s.externalCosts[locale]} kind="dash" className="mt-2 text-[14px]" />
              <h2 className="t-label mt-6 text-muted-foreground">{p.sheetPayment}</h2>
              <p className="mt-2 text-[14px]">{s.paymentTerms[locale]}</p>
              <p className="mt-6 border-t border-border pt-4 text-[13px] text-muted-foreground">{pricingNote[locale]}</p>
            </div>
          </aside>
        </div>
      </div>

      {complementary.length ? (
        <section className="section g-white !min-h-0">
          <div className="wrap">
            <h2 className="t-h3">{p.sheetComplementary}</h2>
            <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {complementary.map((c) => (
                <li key={c.id} className="flex">
                  <ServiceCard service={c} locale={locale} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
      <Footer locale={locale} dict={getDictionary(locale)} />
    </>
  );
}
