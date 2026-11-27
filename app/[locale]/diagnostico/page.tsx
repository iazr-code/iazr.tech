import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { pageMetadata } from "@/lib/seo/metadata";
import { methodology } from "@/lib/data/content";
import { siteConfig } from "@/lib/data/site";
import { Footer } from "@/components/footer";
import { PageHeader } from "@/components/site/blocks";
import { Diagnosis } from "@/components/site/diagnosis";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getSiteCopy(locale).pages;
  return pageMetadata({ locale, path: "/diagnostico", title: t.diagnosisTitle, description: t.diagnosisLead });
}

export default async function DiagnosisPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getSiteCopy(locale);
  const es = locale === "es";
  const first = methodology[0];
  return (
    <>
      <PageHeader locale={locale} crumbs={[{ label: t.pages.diagnosisTitle }]} title={t.pages.diagnosisTitle} lead={t.pages.diagnosisLead} />
      <section className="section g-white !min-h-0">
        <div className="wrap grid grid-cols-1 gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Diagnosis locale={locale} fromQuery />
          </div>
          <aside className="lg:col-span-3 lg:col-start-10">
            <h2 className="font-medium">{es ? "Qué pasa después" : "What happens next"}</h2>
            <ol className="mt-4 grid gap-4 text-[15px]">
              <li className="border-t border-border pt-3">
                {es ? "Revisamos tu solicitud y te respondemos por el canal que elegiste." : "We review your request and reply on the channel you chose."}
              </li>
              <li className="border-t border-border pt-3">
                {first.title[locale]}: {first.body[locale]}
              </li>
              <li className="border-t border-border pt-3">
                {es ? "Recibes una propuesta escrita con alcance, exclusiones, costos de terceros y cronograma." : "You receive a written proposal with scope, exclusions, third-party costs and schedule."}
              </li>
            </ol>
            <p className="mt-6 text-[14px] text-muted-foreground">
              {es ? "¿Prefieres escribir directamente?" : "Prefer to write directly?"}{" "}
              <a href={siteConfig.socials.whatsapp} target="_blank" rel="noopener noreferrer" className="link">
                WhatsApp
              </a>{" "}
              ·{" "}
              <a href={siteConfig.socials.email} className="link">
                {siteConfig.author.email}
              </a>
            </p>
          </aside>
        </div>
      </section>
      <Footer locale={locale} dict={getDictionary(locale)} />
    </>
  );
}
