import Link from "next/link";

import type { Locale } from "@/lib/i18n/config";
import { commercialPackages, pricingNote, recurringPlans, tariffLines } from "@/lib/data/pricingCatalog";
import { methodology } from "@/lib/data/content";
import { units } from "@/lib/data/units";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { CheckList } from "@/components/site/blocks";
import { CurrencySwitch, Price } from "@/components/site/price";

/** The four commercial packages. */
export function PackagesGrid({ locale }: { locale: Locale }) {
  const t = getSiteCopy(locale);
  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {commercialPackages.map((p, i) => (
        <li key={p.id} className={i === 1 ? "package-card package-card--featured" : "package-card"}>
          <p className="font-mono text-[13px] text-accent-text">{p.customQuote ? t.common.customQuote : "IA-ZR"}</p>
          <h3 className="mt-2 font-display text-[22px] font-medium leading-tight tracking-[-0.02em]">{p.name}</h3>
          <p className="mt-3 text-[15px] text-muted-foreground">{p.focus[locale]}</p>
          <p className="mt-auto pt-5 text-[18px] font-medium">
            {p.customQuote ? t.common.customQuote : <Price cop={p.fromCop} unit="Por proyecto" locale={locale} showUnit={false} />}
          </p>
          <Link href={`/${locale}/diagnostico?servicio=paquete:${p.id}`} className={i === 1 ? "btn btn--primary mt-4" : "btn btn--secondary mt-4"}>
            {t.nav.cta}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The five monthly plans. */
export function PlansGrid({ locale }: { locale: Locale }) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {recurringPlans.map((p) => (
        <li key={p.id} className="plan-card">
          <h3 className="font-medium leading-snug">{p.name[locale]}</h3>
          <p className="mt-2 text-[17px] font-medium">
            <Price cop={p.fromCop} unit="Por mes" locale={locale} />
          </p>
          <CheckList items={p.includes[locale]} kind="dot" className="mt-4 text-[14px]" />
        </li>
      ))}
    </ul>
  );
}

/** The 41 reference tariff lines grouped by business unit. */
export function TariffTable({ locale }: { locale: Locale }) {
  const t = getSiteCopy(locale).pages;
  return (
    <div className="tariff">
      <table>
        <caption className="sr-only">{t.pricingLines}</caption>
        <thead>
          <tr>
            <th scope="col">{t.pricingServiceCol}</th>
            <th scope="col" className="max-md:hidden">
              {t.pricingUnitCol}
            </th>
            <th scope="col">{t.pricingFromCol}</th>
          </tr>
        </thead>
        <tbody>
          {tariffLines.map((line) => {
            const unit = units.find((u) => u.id === line.unitIds[0]);
            return (
              <tr key={line.id}>
                <th scope="row">{line.service[locale]}</th>
                <td className="max-md:hidden">
                  <span className="font-mono text-[13px] text-accent-text">{unit?.code}</span> {unit?.name[locale]}
                </td>
                <td>
                  <Price cop={line.fromCop} unit={line.unit} locale={locale} from={false} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Currency switch plus the standard pricing note. */
export function PricingNote({ locale }: { locale: Locale }) {
  const t = getSiteCopy(locale);
  return (
    <div className="flex flex-col gap-4 rounded-[var(--r-lg)] border border-border p-5 md:flex-row md:items-center md:justify-between">
      <p className="max-w-[80ch] text-[14px] text-muted-foreground">{pricingNote[locale]}</p>
      <CurrencySwitch label={t.nav.currency} className="shrink-0" />
    </div>
  );
}

/** The five-phase method. */
export function MethodSteps({ locale }: { locale: Locale }) {
  return (
    <ol className="method">
      {methodology.map((m, i) => (
        <li key={m.id} className="method__step">
          <span className="method__num">0{i + 1}</span>
          <h3 className="mt-4 font-display text-[21px] font-medium tracking-[-0.02em]">{m.title[locale]}</h3>
          <p className="mt-2 text-[15px] text-muted-foreground">{m.body[locale]}</p>
          <p className="mt-4 border-t border-border pt-3 text-[14px]">
            <span className="text-muted-foreground">{locale === "es" ? "Entregable: " : "Deliverable: "}</span>
            {m.deliverable[locale]}
          </p>
        </li>
      ))}
    </ol>
  );
}
