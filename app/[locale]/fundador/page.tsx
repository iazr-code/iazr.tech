import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Download } from "lucide-react";

import { certificationCount, certifications, diplomas, education, experience } from "@/lib/data/experience";
import { projectsCatalog } from "@/lib/data/projectsCatalog";
import { siteConfig } from "@/lib/data/site";
import { isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { localize } from "@/lib/i18n/localized";
import { buildPersonSchema } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { JsonLd } from "@/components/seo/json-ld";
import { Footer } from "@/components/footer";
import { Breadcrumbs, StatusPill } from "@/components/site/blocks";
import { ProjectCard } from "@/components/site/project-showcase";
import { SocialTile, type SocialName } from "@/components/site/social-tile";
import { CV_URL, PORTRAIT_SRC } from "@/components/home/founder";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

const NAME = "Iván Andrés Zúñiga Romo";
const TEACHING = /^(mentor|monitor|profesor|docente)-/;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getSiteCopy(locale).founder;
  return pageMetadata({ locale, path: "/fundador", title: `${NAME} · ${locale === "es" ? "Fundador" : "Founder"}`, description: t.presentation, type: "profile" });
}

export default async function FounderPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getSiteCopy(locale);
  const t = copy.founder;
  const b = t.blocks;
  const work = experience.filter((e) => !TEACHING.test(e.id));
  const teaching = experience.filter((e) => TEACHING.test(e.id));
  const degrees = education.filter((e) => e.id === "ing-sistemas" || e.id === "magister-administracion");
  const specializations = education.filter((e) => e.id === "alta-gerencia" || e.id === "unir-ia");
  const real = projectsCatalog.filter((p) => p.isRealClientProject).slice(0, 6);
  const links: Array<{ id: SocialName; label: string; meta: string; href: string }> = [
    { id: "linkedin", label: "LinkedIn", meta: "/in/iazr96", href: siteConfig.socials.linkedin },
    { id: "github", label: "GitHub", meta: "/andreszuniga96", href: siteConfig.socials.github },
    { id: "instagram", label: "Instagram", meta: "@iazr.tech", href: siteConfig.socials.instagram },
    { id: "email", label: locale === "es" ? "Correo" : "Email", meta: siteConfig.author.email, href: siteConfig.socials.email },
    { id: "whatsapp", label: "WhatsApp", meta: siteConfig.author.whatsappDisplay, href: siteConfig.socials.whatsapp },
  ];

  return (
    <>
      {/* 1 · Presentación */}
      <header className="g-night page-header arch-grid">
        <div className="wrap">
          <Breadcrumbs crumbs={[{ label: copy.nav.about, href: `/${locale}/nosotros` }, { label: locale === "es" ? "Fundador" : "Founder" }]} locale={locale} />
          <div className="mt-8 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="font-mono text-[13px] uppercase tracking-[0.08em] text-[var(--c-turquesa)]">{t.eyebrow}</p>
              <h1 className="t-h1 mt-3 max-w-[20ch]">{NAME}</h1>
              <h2 className="sr-only">{b.presentation}</h2>
              <p className="t-lead mt-5 max-w-[62ch]">{t.presentation}</p>
              <div className="btn-row btn-row--stack mt-8">
                <a href={CV_URL} target="_blank" rel="noopener noreferrer" className="btn btn--primary">
                  <Download className="size-4" aria-hidden="true" />
                  {t.cvCta}
                </a>
                <Link href={`/${locale}/diagnostico`} className="btn btn--secondary">
                  {copy.nav.cta}
                </Link>
              </div>
            </div>
            <div className="lg:col-span-4">
              <div className="founder-portrait">
                <Image src={PORTRAIT_SRC} alt={NAME} fill priority sizes="(max-width: 1024px) 60vw, 320px" quality={90} className="object-cover" />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 2 · Perfil · 3 · Experiencia destacada */}
      <section className="section g-ivory !min-h-0">
        <div className="wrap grid grid-cols-1 gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="t-h2">{b.profile}</h2>
            <p className="t-lead mt-4">{t.profile}</p>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <h2 className="t-h3">{b.experience}</h2>
            <ol className="mt-5 grid gap-0">
              {work.map((e) => (
                <li key={e.id} className="grid gap-1 border-t border-border py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
                  <p className="text-[14px] text-muted-foreground">{localize(e.period, locale)}</p>
                  <div>
                    <p className="font-medium leading-snug">{localize(e.role, locale)}</p>
                    <p className="text-[14px] text-muted-foreground">{e.org}</p>
                    <p className="mt-2 text-[15px]">{localize(e.description, locale)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 4 · Formación académica · 5 · Especializaciones */}
      <section className="section g-white !min-h-0">
        <div className="wrap grid grid-cols-1 gap-x-10 gap-y-12 lg:grid-cols-2">
          <div>
            <h2 className="t-h3">{b.education}</h2>
            <ul className="mt-5 grid gap-4">
              {degrees.map((e) => (
                <li key={e.id} className="sheet-block">
                  <p className="font-medium leading-snug">{localize(e.degree, locale)}</p>
                  <p className="text-[14px] text-muted-foreground">
                    {e.institution} · {localize(e.period, locale)}
                  </p>
                  <p className="mt-2 text-[15px]">{localize(e.description, locale)}</p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="t-h3">{b.specializations}</h2>
            <ul className="mt-5 grid gap-4">
              {specializations.map((e) => (
                <li key={e.id} className="sheet-block">
                  <p className="flex flex-wrap items-center gap-2 font-medium leading-snug">
                    {localize(e.degree, locale)}
                    {e.id === "unir-ia" ? <StatusPill label={t.inProgress} tone="outline" /> : null}
                  </p>
                  <p className="text-[14px] text-muted-foreground">
                    {e.institution}
                    {e.id === "unir-ia" ? "" : ` · ${localize(e.period, locale)}`}
                  </p>
                  <p className="mt-2 text-[15px]">{localize(e.description, locale)}</p>
                </li>
              ))}
            </ul>
            <ul className="mt-6 grid gap-x-6 sm:grid-cols-2">
              {diplomas.map((d) => (
                <li key={d.es} className="border-t border-border py-3 text-[15px]">
                  {localize(d, locale)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 6 · Certificaciones verificables */}
      <section id="certificaciones" className="section g-ivory !min-h-0 scroll-mt-[var(--nav)]">
        <div className="wrap">
          <h2 className="t-h2">
            {b.certifications} <span className="font-mono text-[0.5em] text-accent-text">{certificationCount}</span>
          </h2>
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {certifications.map((group) => (
              <article key={group.id} className="sheet-block">
                <h3 className="font-medium tracking-[-0.015em]">{group.vendor}</h3>
                <p className="mt-1 text-[14px] text-muted-foreground">{localize(group.description, locale)}</p>
                <ul className="mt-4">
                  {group.credentials.map((c) => (
                    <li key={c.name} className="border-t border-border py-3">
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-medium leading-snug">{c.name}</span>
                        {c.verifyUrl ? (
                          <a href={c.verifyUrl} target="_blank" rel="noopener noreferrer" className="link shrink-0 text-[14px]">
                            {t.verify}
                            <span className="sr-only">: {c.name}</span>
                          </a>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-[14px] text-muted-foreground">
                        {c.issuer}
                        {c.date ? ` · ${localize(c.date, locale)}` : ""}
                      </p>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7 · Dirección tecnológica · 8 · Seguridad de la información */}
      <section className="section g-night !min-h-0">
        <div className="wrap grid grid-cols-1 gap-x-10 gap-y-10 lg:grid-cols-2">
          <div>
            <h2 className="t-h3">{b.techLeadership}</h2>
            <p className="t-lead mt-4">{t.techLeadership}</p>
          </div>
          <div>
            <h2 className="t-h3">{b.security}</h2>
            <p className="t-lead mt-4">{t.security}</p>
          </div>
        </div>
      </section>

      {/* 9 · Proyectos */}
      <section className="section g-white !min-h-0">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="t-h2">{b.projects}</h2>
            <Link href={`/${locale}/proyectos`} className="link">
              {copy.common.viewAll}
            </Link>
          </div>
          <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {real.map((p) => (
              <li key={p.id} className="flex">
                <ProjectCard project={p} locale={locale} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 10 · Formación y mentoría */}
      <section className="section g-ivory !min-h-0">
        <div className="wrap grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="t-h2">{b.teaching}</h2>
            <p className="t-lead mt-4">{t.teaching}</p>
          </div>
          <ol className="lg:col-span-7 lg:col-start-6">
            {teaching.map((e) => (
              <li key={e.id} className="grid gap-1 border-t border-border py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
                <p className="text-[14px] text-muted-foreground">{localize(e.period, locale)}</p>
                <div>
                  <p className="font-medium leading-snug">{localize(e.role, locale)}</p>
                  <p className="text-[14px] text-muted-foreground">{e.org}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 11 · Filosofía de trabajo · 12 · Relación con IA-ZR */}
      <section className="section g-night !min-h-0">
        <div className="wrap grid grid-cols-1 gap-x-10 gap-y-10 lg:grid-cols-2">
          <div>
            <h2 className="t-h3">{b.philosophy}</h2>
            <p className="mt-4 font-display text-[clamp(24px,1.4vw+16px,34px)] font-medium leading-tight tracking-[-0.02em]">{t.philosophy}</p>
          </div>
          <div>
            <h2 className="t-h3">{b.relation}</h2>
            <p className="t-lead mt-4">{t.relation}</p>
            <Link href={`/${locale}/nosotros`} className="btn btn--secondary mt-6">
              {copy.nav.about}
            </Link>
          </div>
        </div>
      </section>

      {/* 13 · Enlaces profesionales · 14 · Hoja de vida */}
      <section className="section g-white !min-h-0">
        <div className="wrap grid grid-cols-1 gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="t-h3">{b.links}</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {links.map((l) => (
                <li key={l.id}>
                  <a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="channel-pill">
                    <SocialTile name={l.id} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-tight">{l.label}</span>
                      <span className="block truncate text-[13px] text-muted-foreground">{l.meta}</span>
                    </span>
                    <ArrowUpRight className="channel-pill__arrow size-4" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <h2 className="t-h3">{b.cv}</h2>
            <p className="mt-4 text-muted-foreground">
              {locale === "es" ? "Trayectoria, formación y certificaciones en un documento." : "Career, education and certifications in one document."}
            </p>
            <a href={CV_URL} target="_blank" rel="noopener noreferrer" className="btn btn--primary mt-6">
              <Download className="size-4" aria-hidden="true" />
              {t.cvCta}
            </a>
          </div>
        </div>
      </section>
      <Footer locale={locale} dict={getDictionary(locale)} />
      <JsonLd data={{ "@context": "https://schema.org", ...buildPersonSchema(locale) }} />
    </>
  );
}
