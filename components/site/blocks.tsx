import Link from "next/link";
import { ArrowUpRight, Check, ChevronRight, Minus } from "lucide-react";

import type { Locale } from "@/lib/i18n/config";
import type { BusinessUnit, ServiceSheet } from "@/lib/types/iazr";
import { siteConfig } from "@/lib/data/site";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { unitStartingPrice } from "@/lib/data/pricingCatalog";
import { serviceView } from "@/lib/data/views";
import { cn } from "@/lib/utils";
import { JsonLd } from "@/components/seo/json-ld";
import { Price } from "@/components/site/price";
import { RevealWords } from "@/components/site/reveal-words";
import { ServiceTile } from "@/components/site/service-tile";
import { UnitIcon } from "@/components/site/unit-icon";

export type Crumb = { label: string; href?: string };

/** Breadcrumb trail with its BreadcrumbList JSON-LD. */
export function Breadcrumbs({ crumbs, locale }: { crumbs: Crumb[]; locale: Locale }) {
  const t = getSiteCopy(locale).common;
  const all: Crumb[] = [{ label: t.home, href: `/${locale}` }, ...crumbs];
  return (
    <>
      <nav aria-label={t.breadcrumb} className="breadcrumbs">
        <ol>
          {all.map((c, i) => (
            <li key={`${c.label}-${i}`}>
              {c.href && i < all.length - 1 ? <Link href={c.href}>{c.label}</Link> : <span aria-current={i === all.length - 1 ? "page" : undefined}>{c.label}</span>}
              {i < all.length - 1 ? <ChevronRight className="size-3.5" aria-hidden="true" /> : null}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.label,
            ...(c.href ? { item: `${siteConfig.url}${c.href}` } : {}),
          })),
        }}
      />
    </>
  );
}

/** The header of every inner page: breadcrumbs, eyebrow, h1 and lead, on Negro Piano. */
export function PageHeader({
  locale,
  crumbs,
  eyebrow,
  title,
  lead,
  children,
}: {
  locale: Locale;
  crumbs: Crumb[];
  eyebrow?: string;
  title: string;
  lead?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="g-night page-header arch-grid">
      <div className="wrap">
        <Breadcrumbs crumbs={crumbs} locale={locale} />
        {eyebrow ? <p className="mt-8 font-mono text-[13px] uppercase tracking-[0.08em] text-[var(--c-turquesa)]">{eyebrow}</p> : null}
        <h1 className={cn("t-h1 max-w-[22ch]", eyebrow ? "mt-3" : "mt-8")}>{title}</h1>
        {lead ? <p className="t-lead mt-5 max-w-[64ch]">{lead}</p> : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </header>
  );
}

/** A section heading: optional eyebrow, h2 and lead. */
export function SectionHead({ eyebrow, title, lead, className, id }: { eyebrow?: string; title: string; lead?: string; className?: string; id?: string }) {
  return (
    <div className={cn("max-w-[64ch]", className)}>
      {eyebrow ? <p className="font-mono text-[13px] uppercase tracking-[0.08em] text-accent-text">{eyebrow}</p> : null}
      <h2 id={id} className={cn("t-h2", eyebrow && "mt-3")}>
        <RevealWords text={title} />
      </h2>
      {lead ? <p className="t-lead mt-4">{lead}</p> : null}
    </div>
  );
}

/** A business unit card: code, icon, name, summary, starting price and link. */
export function UnitCard({ unit, locale }: { unit: BusinessUnit; locale: Locale }) {
  const t = getSiteCopy(locale).common;
  const from = unitStartingPrice(unit.id);
  return (
    <Link href={`/${locale}/servicios/${unit.slug}`} className="unit-card lift" data-cursor="open">
      <span className="flex items-center justify-between gap-3">
        <span className="unit-card__icon">
          <UnitIcon icon={unit.icon} />
        </span>
        <span className="font-mono text-[13px] text-accent-text">{unit.code}</span>
      </span>
      <span className="mt-5 block font-display text-[clamp(19px,0.4vw+17px,22px)] font-medium leading-snug tracking-[-0.02em]">{unit.name[locale]}</span>
      <span className="mt-2 block text-[15px] text-muted-foreground">{unit.summary[locale]}</span>
      <span className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-4">
        {from ? <Price cop={from.fromCop} unit={from.unit} locale={locale} showUnit={false} className="text-[14px]" /> : <span />}
        <span className="inline-flex items-center gap-1 text-[14px] font-medium">
          {t.viewUnit}
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}

/** A service card for catalogues and unit pages (server side). */
export function ServiceCard({ service, locale }: { service: ServiceSheet; locale: Locale }) {
  return <ServiceTile view={serviceView(service, locale)} locale={locale} />;
}

/** A two-column list of checks (included) or dashes (excluded). */
export function CheckList({ items, kind = "check", className }: { items: string[]; kind?: "check" | "dash" | "dot"; className?: string }) {
  return (
    <ul className={cn("grid gap-2", className)}>
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5">
          {kind === "check" ? (
            <Check className="mt-1 size-4 shrink-0 text-accent-text" aria-hidden="true" />
          ) : kind === "dash" ? (
            <Minus className="mt-1 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          ) : (
            <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[var(--c-turquesa)]" aria-hidden="true" />
          )}
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** FAQ as native disclosure widgets (keyboard and screen-reader friendly). */
export function FaqList({ items, locale }: { items: Array<{ q: { es: string; en: string }; a: { es: string; en: string } }>; locale: Locale }) {
  return (
    <div className="faq">
      {items.map((f) => (
        <details key={f.q.es} className="faq__item">
          <summary>
            <span>{f.q[locale]}</span>
            <ChevronRight className="faq__chev size-5 shrink-0" aria-hidden="true" />
          </summary>
          <p className="pb-5 pr-8 text-muted-foreground">{f.a[locale]}</p>
        </details>
      ))}
    </div>
  );
}

/** FAQPage JSON-LD for a list of questions. */
export function FaqJsonLd({ items, locale }: { items: Array<{ q: { es: string; en: string }; a: { es: string; en: string } }>; locale: Locale }) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: items.map((f) => ({ "@type": "Question", name: f.q[locale], acceptedAnswer: { "@type": "Answer", text: f.a[locale] } })),
      }}
    />
  );
}

/** Status pill for projects and lab modules. */
export function StatusPill({ label, tone = "neutral" }: { label: string; tone?: "accent" | "neutral" | "outline" }) {
  return <span className={cn("status-pill", tone === "accent" && "status-pill--accent", tone === "outline" && "status-pill--outline")}>{label}</span>;
}
