"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";

import type { Locale } from "@/lib/i18n/config";
import type { BusinessUnitId } from "@/lib/types/iazr";
import type { QuickQuoteUnit } from "@/lib/data/views";
import { formatPrice } from "@/lib/data/pricingCatalog";
import { useCurrency } from "@/lib/currency-store";
import { QUOTE_UPPER_FACTOR } from "@/lib/lab/quote";
import { siteConfig } from "@/lib/data/site";
import { cn } from "@/lib/utils";
import { CurrencySwitch } from "@/components/site/price";

export type QuickQuoteLabels = {
  step1: string;
  step2: string;
  step3: string;
  scopes: string[];
  range: string;
  note: string;
  whatsapp: string;
  diagnosis: string;
  pick: string;
  from: string;
  currency: string;
};

/** Line → scope → currency: an orientative range from the price list in three clicks. */
export function QuickQuote({ locale, units, labels }: { locale: Locale; units: QuickQuoteUnit[]; labels: QuickQuoteLabels }) {
  const [unitId, setUnitId] = useState<BusinessUnitId>(units[0].id);
  const [scope, setScope] = useState<number | null>(null);
  const currency = useCurrency();
  const fmt = (cop: number) => formatPrice(cop, currency, locale);
  const unit = units.find((u) => u.id === unitId)!;
  // Three options read Basic / Standard / Advanced; a unit with only two project lines shows Basic / Advanced.
  const scopeLabel = (i: number) => (unit.options.length >= 3 ? labels.scopes[i] : labels.scopes[i === 0 ? 0 : 2]);
  const option = scope === null ? null : unit.options[scope];
  const low = option?.cop ?? 0;
  const high = Math.round((low * QUOTE_UPPER_FACTOR) / 1000) * 1000;
  const brief = option
    ? locale === "es"
      ? `Hola IA-ZR, coticé en el estudio: ${unit.code} ${unit.short} · ${scopeLabel(scope!)} (${option.label}). Rango: ${fmt(low)} – ${fmt(high)}. Quisiera validar el alcance.`
      : `Hi IA-ZR, I quoted in the studio: ${unit.code} ${unit.short} · ${scopeLabel(scope!)} (${option.label}). Range: ${fmt(low)} – ${fmt(high)}. I'd like to confirm the scope.`
    : "";

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <div className="grid gap-7">
        <fieldset>
          <legend className="quick-step">
            <span>1</span>
            {labels.step1}
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {units.map((u) => (
              <button
                key={u.id}
                type="button"
                aria-pressed={u.id === unitId}
                onClick={() => {
                  setUnitId(u.id);
                  setScope(null);
                }}
                className={cn("chip", u.id === unitId && "chip--on")}
              >
                <span className="font-mono text-[12px] opacity-70">{u.code}</span> {u.short}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="quick-step">
            <span>2</span>
            {labels.step2}
          </legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {unit.options.map((o, i) => (
              <button key={o.id} type="button" aria-pressed={scope === i} onClick={() => setScope(i)} className="scope-card">
                <span className="text-[13px] font-medium text-accent-text">{scopeLabel(i)}</span>
                <span className="mt-1 block font-medium leading-snug">{o.label}</span>
                <span className="mt-2 block text-[13px] text-muted-foreground">
                  {labels.from} {fmt(o.cop)}
                </span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="quick-step">
            <span>3</span>
            {labels.step3}
          </legend>
          <CurrencySwitch label={labels.currency} className="mt-3" />
        </fieldset>
      </div>
      <div className="quick-result" aria-live="polite">
        <p className="text-[13px] text-muted-foreground">{labels.range}</p>
        {option ? (
          <>
            <p className="mt-1 font-display text-[clamp(26px,2.4vw,36px)] font-semibold leading-tight tracking-[-0.02em]">
              {fmt(low)} – {fmt(high)}
            </p>
            <p className="mt-1 text-[14px]">
              {unit.code} · {option.label}
            </p>
            <p className="mt-4 text-[13px] text-muted-foreground">{labels.note}</p>
            <div className="mt-5 grid gap-2">
              <a href={`${siteConfig.socials.whatsapp}?text=${encodeURIComponent(brief)}`} target="_blank" rel="noopener noreferrer" className="btn btn--secondary">
                <MessageCircle className="size-4" aria-hidden="true" />
                {labels.whatsapp}
              </a>
              <Link href={`/${locale}/diagnostico?servicio=otro&brief=${encodeURIComponent(brief)}`} className="btn btn--primary">
                {labels.diagnosis}
              </Link>
            </div>
          </>
        ) : (
          <p className="mt-3 text-muted-foreground">{labels.pick}</p>
        )}
      </div>
    </div>
  );
}
