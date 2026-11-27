import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { pageMetadata } from "@/lib/seo/metadata";
import { sectorsContent } from "@/lib/data/content";
import { SECTORS, projectsCatalog } from "@/lib/data/projectsCatalog";
import { units } from "@/lib/data/units";
import { Footer } from "@/components/footer";
import { PageHeader } from "@/components/site/blocks";
import { ProjectCard } from "@/components/site/project-showcase";
import { UnitIcon } from "@/components/site/unit-icon";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getSiteCopy(locale).pages;
  return pageMetadata({ locale, path: "/sectores", title: t.sectorsTitle, description: t.sectorsLead });
}

export default async function SectorsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getSiteCopy(locale);
  return (
    <>
      <PageHeader locale={locale} crumbs={[{ label: t.nav.sectors }]} title={t.pages.sectorsTitle} lead={t.pages.sectorsLead}>
        <ul className="flex flex-wrap gap-2">
          {sectorsContent.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="status-pill status-pill--outline">
                {SECTORS[s.id][locale]}
              </a>
            </li>
          ))}
        </ul>
      </PageHeader>
      {sectorsContent.map((s, i) => {
        // Real projects first, then reference cases, two per sector.
        const cases = projectsCatalog
          .filter((p) => p.sectorId === s.id)
          .sort((a, b) => Number(b.isRealClientProject) - Number(a.isRealClientProject))
          .slice(0, 2);
        return (
          <section key={s.id} id={s.id} className={`section ${i % 2 ? "g-white" : "g-ivory"} !min-h-0 scroll-mt-[var(--nav)]`}>
            <div className="wrap grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="font-mono text-[13px] text-accent-text">{String(i + 1).padStart(2, "0")}</p>
                <h2 className="t-h2 mt-2">{SECTORS[s.id][locale]}</h2>
                <p className="t-lead mt-4">{s.body[locale]}</p>
                <ul className="mt-6 grid gap-2">
                  {s.unitIds.map((id) => {
                    const u = units.find((x) => x.id === id)!;
                    return (
                      <li key={id}>
                        <Link href={`/${locale}/servicios/${u.slug}`} className="inline-flex items-center gap-2 text-[15px] font-medium hover:underline">
                          <UnitIcon icon={u.icon} className="size-4 text-accent-text" />
                          <span className="font-mono text-[13px] text-accent-text">{u.code}</span>
                          {u.name[locale]}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
              {cases.length ? (
                <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8">
                  {cases.map((p) => (
                    <li key={p.id} className="flex">
                      <ProjectCard project={p} locale={locale} />
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </section>
        );
      })}
      <Footer locale={locale} dict={getDictionary(locale)} />
    </>
  );
}
