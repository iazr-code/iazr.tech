import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { isLocale, locales, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { pageMetadata } from "@/lib/seo/metadata";
import { controlProduct, labModules, type LabModuleStatus } from "@/lib/data/content";
import { recurringPlans, tariffById, tariffLines } from "@/lib/data/pricingCatalog";
import { serviceViews, unitOptions } from "@/lib/data/views";
import { Footer } from "@/components/footer";
import { CheckList, PageHeader, StatusPill } from "@/components/site/blocks";
import { STATUS_LABEL } from "@/components/home/sections";
import { Advisor } from "@/components/lab/advisor";
import { QuoteBuilder } from "@/components/lab/quote-builder";
import { SecurityCheck } from "@/components/lab/security-check";
import { NfcLab } from "@/components/lab/nfc-lab";
import { BiDashboard } from "@/components/lab/bi-dashboard";
import { Assessments } from "@/components/lab/assessments";
import { ScannerButton } from "@/components/lab/scanner-button";
import { RoiSection } from "@/components/roi/roi-section";
import { ArchitectureSandbox } from "@/components/home/architecture-sandbox";
import { FlowSection } from "@/components/home/flow";
import { PortalButton } from "@/components/passkey/portal-button";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getSiteCopy(locale).pages;
  return pageMetadata({ locale, path: "/lab", title: t.labTitle, description: t.labLead });
}

const TONE: Record<LabModuleStatus, "accent" | "outline"> = { demo: "accent", product: "accent", case: "accent", simulation: "outline", concept: "outline" };

/** The heading every lab module opens with: number, title, honest status and what it does. */
function ModuleHead({ id, locale, index }: { id: string; locale: Locale; index: number }) {
  const m = labModules.find((x) => x.id === id)!;
  const t = getSiteCopy(locale).common;
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-[64ch]">
        <p className="font-mono text-[13px] text-accent-text">Lab · {String(index).padStart(2, "0")}</p>
        <h2 className="t-h2 mt-2">{m.title[locale]}</h2>
        <p className="t-lead mt-3">{m.body[locale]}</p>
      </div>
      <StatusPill label={t[STATUS_LABEL[m.status]]} tone={TONE[m.status]} />
    </div>
  );
}

export default async function LabPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getSiteCopy(locale);
  const dict = getDictionary(locale);
  const es = locale === "es";
  const services = serviceViews(locale);
  const units = unitOptions(locale);
  const lines = tariffLines.map((l) => ({ id: l.id, label: l.service[locale], cop: l.fromCop, unit: l.unit, unitIds: l.unitIds }));
  const plans = recurringPlans.map((p) => ({ id: `plan:${p.id}`, label: p.name[locale], cop: p.fromCop, unit: "Por mes" as const, unitIds: [] }));
  const order = labModules.map((m) => m.id);
  const n = (id: string) => order.indexOf(id) + 1;
  const section = "section !min-h-0 scroll-mt-[var(--nav)]";

  return (
    <>
      <PageHeader locale={locale} crumbs={[{ label: copy.nav.resources }]} eyebrow="IAZR Innovation Lab" title={copy.pages.labTitle} lead={copy.pages.labLead}>
        <nav aria-label={es ? "Módulos del laboratorio" : "Lab modules"}>
          <ul className="flex flex-wrap gap-2">
            {labModules.map((m) => (
              <li key={m.id}>
                <a href={`#${m.id}`} className="status-pill status-pill--outline">
                  {m.title[locale]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="mt-6 max-w-[72ch] text-[14px] text-muted-foreground">
          {es
            ? "Cada módulo dice qué es: «Demostración funcional» corre de verdad en tu navegador o en nuestro servidor; «Simulación» usa datos de ejemplo; «Producto disponible» se puede contratar hoy; «Desarrollo conceptual» describe una arquitectura aún no construida."
            : "Each module says what it is: “Working demo” really runs in your browser or on our server; “Simulation” uses sample data; “Available product” can be hired today; “Concept” describes an architecture not built yet."}
        </p>
      </PageHeader>

      <section id="asesor" className={`${section} g-ivory`}>
        <div className="wrap">
          <ModuleHead id="asesor" locale={locale} index={n("asesor")} />
          <div className="mt-10">
            <Advisor locale={locale} services={services} units={units} plans={recurringPlans.map((p) => ({ id: p.id, name: p.name[locale], cop: p.fromCop }))} />
          </div>
        </div>
      </section>

      <section id="cotizador" className={`${section} g-white`}>
        <div className="wrap">
          <ModuleHead id="cotizador" locale={locale} index={n("cotizador")} />
          <div className="mt-10">
            <QuoteBuilder locale={locale} lines={lines} plans={plans} units={units} />
          </div>
        </div>
      </section>

      <section id="seguridad" className={`${section} g-night`}>
        <div className="wrap">
          <ModuleHead id="seguridad" locale={locale} index={n("seguridad")} />
          <div className="mt-10 max-w-[1040px]">
            <SecurityCheck locale={locale} />
          </div>
        </div>
      </section>

      <section id="nfc" className={`${section} g-ivory`}>
        <div className="wrap">
          <ModuleHead id="nfc" locale={locale} index={n("nfc")} />
          <div className="mt-10">
            <NfcLab locale={locale} cardCop={tariffById("tarjeta-nfc")?.fromCop ?? 0} kitCop={tariffById("kit-nfc-qr")?.fromCop ?? 0} />
          </div>
        </div>
      </section>

      <div className="scroll-mt-[var(--nav)]">
        <RoiSection t={dict.roi} tracks={dict.tracks} locale={locale} />
      </div>

      <section id="arquitectura" className={`${section} g-white`}>
        <div className="wrap">
          <ModuleHead id="arquitectura" locale={locale} index={n("arquitectura")} />
          <div className="mt-10">
            <ArchitectureSandbox t={dict.tracks.sandbox} locale={locale} />
          </div>
        </div>
      </section>

      <FlowSection t={dict.flow} />

      <section id="bi" className={`${section} g-ivory`}>
        <div className="wrap">
          <ModuleHead id="bi" locale={locale} index={n("bi")} />
          <div className="mt-10">
            <BiDashboard locale={locale} />
          </div>
        </div>
      </section>

      <section className={`${section} g-night`}>
        <div className="wrap grid grid-cols-1 gap-x-10 gap-y-14 lg:grid-cols-2">
          <div id="escaner" className="scroll-mt-[var(--nav)]">
            <ModuleHead id="escaner" locale={locale} index={n("escaner")} />
            <div className="mt-8">
              <ScannerButton label={dict.flow.scanner.open} />
              <p className="mt-3 text-[14px] text-muted-foreground">{dict.flow.scanner.note}</p>
            </div>
          </div>
          <div id="portal" className="scroll-mt-[var(--nav)]">
            <ModuleHead id="portal" locale={locale} index={n("portal")} />
            <div className="mt-8">
              <PortalButton t={dict.portal} listen />
            </div>
            <h3 className="t-label mt-8 text-muted-foreground">
              {copy.pages.controlPortal} · {controlProduct.portal.status[locale]}
            </h3>
            <p className="mt-2 text-[15px] text-muted-foreground">{controlProduct.portal.body[locale]}</p>
            <CheckList items={controlProduct.portal.points[locale]} kind="dot" className="mt-4 text-[15px]" />
          </div>
        </div>
      </section>

      <section id="evaluaciones" className={`${section} g-white`}>
        <div className="wrap">
          <ModuleHead id="evaluaciones" locale={locale} index={n("evaluaciones")} />
          <div className="mt-10">
            <Assessments locale={locale} services={services} />
          </div>
        </div>
      </section>
      <Footer locale={locale} dict={dict} />
    </>
  );
}
