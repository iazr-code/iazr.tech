import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

import { isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { pageMetadata } from "@/lib/seo/metadata";
import { projectBySlug, projectsCatalog } from "@/lib/data/projectsCatalog";
import { units } from "@/lib/data/units";
import { projectView } from "@/lib/data/views";
import { Footer } from "@/components/footer";
import { CheckList, PageHeader, StatusPill } from "@/components/site/blocks";
import { ProjectCard } from "@/components/site/project-showcase";
import { SafeImage } from "@/components/site/safe-image";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.flatMap((locale) => projectsCatalog.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const p = projectBySlug(slug);
  if (!p) return {};
  return pageMetadata({ locale, path: `/proyectos/${p.slug}`, title: p.name[locale], description: p.solution[locale], type: "article" });
}

export default async function ProjectPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const p = projectBySlug(slug);
  if (!p) notFound();
  const t = getSiteCopy(locale);
  const pg = t.pages;
  const related = projectsCatalog.filter((x) => x.id !== p.id && x.unitIds.some((u) => p.unitIds.includes(u))).slice(0, 3);
  const live = p.liveUrl ? (p.liveUrl.startsWith("/") ? `/${locale}${p.liveUrl}` : p.liveUrl) : null;

  return (
    <>
      <PageHeader
        locale={locale}
        crumbs={[{ label: t.nav.projects, href: `/${locale}/proyectos` }, { label: p.name[locale] }]}
        eyebrow={`${p.sector[locale]} · ${p.primarySkill[locale]}`}
        title={p.name[locale]}
        lead={p.solution[locale]}
      >
        <div className="flex flex-wrap items-center gap-3">
          <StatusPill label={projectView(p, locale).status} tone={p.isRealClientProject ? "accent" : "outline"} />
          {p.unitIds.map((id) => {
            const u = units.find((x) => x.id === id)!;
            return (
              <Link key={id} href={`/${locale}/servicios/${u.slug}`} className="status-pill status-pill--outline">
                {u.code} · {u.name[locale]}
              </Link>
            );
          })}
        </div>
      </PageHeader>

      <section className="section g-ivory !min-h-0 !pt-14">
        <div className="wrap grid grid-cols-1 gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="project-hero-image">
              <SafeImage src={p.coverImage} alt={p.coverAlt[locale]} fallbackLabel={p.name[locale]} fill sizes="(max-width: 1024px) 100vw, 720px" className="object-cover object-top" priority unoptimized={p.coverImage.endsWith(".svg")} />
            </div>
            <p className="mt-4 rounded-[var(--r-md)] border border-border p-4 text-[14px] text-muted-foreground">
              {p.isRealClientProject ? pg.projectRealNote : pg.projectDemoNote}
            </p>
          </div>
          <div className="grid content-start gap-6 lg:col-span-5">
            <div>
              <h2 className="t-label text-muted-foreground">{pg.projectNeed}</h2>
              <p className="mt-1.5">{p.need[locale]}</p>
            </div>
            <div>
              <h2 className="t-label text-muted-foreground">{pg.projectProblem}</h2>
              <p className="mt-1.5">{p.problem[locale]}</p>
            </div>
            <div>
              <h2 className="t-label text-muted-foreground">{pg.projectScope}</h2>
              <p className="mt-1.5">{p.scope[locale]}</p>
            </div>
            <div>
              <h2 className="t-label text-muted-foreground">{t.common.technologies}</h2>
              <p className="mt-2 flex flex-wrap gap-2">
                {p.technologies.map((tech) => (
                  <span key={tech} className="status-pill status-pill--outline">
                    {tech}
                  </span>
                ))}
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <h2 className="t-label text-muted-foreground">{pg.projectFeatures}</h2>
                <CheckList items={p.features[locale]} className="mt-2" />
              </div>
              <div>
                <h2 className="t-label text-muted-foreground">{pg.projectDeliverables}</h2>
                <CheckList items={p.deliverables[locale]} kind="dot" className="mt-2" />
              </div>
            </div>
            <div className="rounded-[var(--r-lg)] bg-[var(--c-piano)] p-5 text-[var(--c-marfil)]">
              <h2 className="t-label text-[var(--c-turquesa)]">{p.isRealClientProject ? pg.projectResults : pg.projectExpected}</h2>
              <p className="mt-2">{p.resultsSummary[locale]}</p>
            </div>
            <div className="btn-row btn-row--stack">
              {live ? (
                <a href={live} target={live.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="btn btn--secondary">
                  {t.common.visit}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              ) : null}
              <Link href={`/${locale}/diagnostico?servicio=otro`} className="btn btn--primary">
                {t.nav.cta}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {related.length ? (
        <section className="section g-white !min-h-0">
          <div className="wrap">
            <h2 className="t-h3">{locale === "es" ? "Casos relacionados" : "Related cases"}</h2>
            <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <li key={r.id} className="flex">
                  <ProjectCard project={r} locale={locale} />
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
