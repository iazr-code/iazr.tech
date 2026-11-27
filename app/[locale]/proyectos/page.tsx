import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { localize } from "@/lib/i18n/localized";
import { pageMetadata } from "@/lib/seo/metadata";
import { featuredProjects } from "@/lib/data/projects";
import { projectsCatalog } from "@/lib/data/projectsCatalog";
import { Footer } from "@/components/footer";
import { Cases } from "@/components/home/cases";
import { PageHeader } from "@/components/site/blocks";
import { ProjectShowcase } from "@/components/site/project-showcase";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getSiteCopy(locale).pages;
  return pageMetadata({ locale, path: "/proyectos", title: t.projectsTitle, description: t.projectsLead });
}

export default async function ProjectsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getSiteCopy(locale);
  const dict = getDictionary(locale);
  const cases = featuredProjects.map((p) => ({
    id: p.id,
    name: p.name,
    role: localize(p.role, locale),
    year: p.year,
    description: localize(p.description, locale),
    stack: p.stack,
    href: p.href,
    hrefLabel: localize(p.hrefLabel, locale),
    image: p.image,
    imageAlt: `${dict.cases.screenshotAlt} ${p.name}`,
    results: p.results ? localize(p.results, locale) : undefined,
    resultsLabel: dict.cases.resultsLabel,
    highlights: p.highlights?.map((h) => ({ value: h.value, label: localize(h.label, locale) })),
    industries: p.industries,
  }));

  return (
    <>
      <PageHeader locale={locale} crumbs={[{ label: t.nav.projects }]} title={t.pages.projectsTitle} lead={t.pages.projectsLead} />
      <section className="section g-white !min-h-0 !pt-14">
        <div className="wrap">
          <ProjectShowcase projects={projectsCatalog} locale={locale} />
        </div>
      </section>
      {/* The nine real deployments in the 3D viewer. Cases keeps its own transparent ground so the fixed WebGL canvas shows through. */}
      <Cases items={cases} title={t.pages.projectsRealViewer} lead={t.pages.projectRealNote} listLabel={dict.cases.listLabel} stackLabel={dict.cases.stack} filters={dict.cases.filters} />
      <Footer locale={locale} dict={dict} />
    </>
  );
}
