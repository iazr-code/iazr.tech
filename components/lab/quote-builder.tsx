"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, MessageCircle, Trash2 } from "lucide-react";

import type { Locale } from "@/lib/i18n/config";
import type { BusinessUnitId, PricingUnit } from "@/lib/types/iazr";
import type { UnitOption } from "@/lib/data/views";
import { formatPrice, pricingNote, pricingUnitLabel } from "@/lib/data/pricingCatalog";
import { useCurrency } from "@/lib/currency-store";
import { siteConfig } from "@/lib/data/site";
import { QUOTE_UPPER_FACTOR, effectiveQty, lineTotal, quoteSummary, quoteTotals, type QuoteItem } from "@/lib/lab/quote";
import { cn } from "@/lib/utils";
import { CurrencySwitch } from "@/components/site/price";

export type QuoteLineOption = { id: string; label: string; cop: number; unit: PricingUnit; unitIds: BusinessUnitId[] };

const T = {
  es: {
    categories: "1 · Elige las categorías",
    lines: "2 · Marca los servicios",
    plans: "Planes mensuales (opcional)",
    hours: "Horas",
    units: "Unidades",
    summary: "Cotización preliminar",
    empty: "Marca uno o más servicios para ver el rango.",
    oneTime: "Rango inicial",
    monthly: "Mensual",
    assumption: `El valor inferior suma los precios «desde» del tarifario; el superior aplica un margen de complejidad de ×${QUOTE_UPPER_FACTOR}. Es una suposición de esta herramienta, no una tarifa.`,
    pdf: "Descargar PDF",
    whatsapp: "Enviar por WhatsApp",
    diagnosis: "Llevar al diagnóstico",
    remove: "Quitar",
    pdfTitle: "Cotización preliminar",
    pdfIntro: "Rango orientativo calculado en el IAZR Lab a partir del tarifario publicado. El valor final se confirma en una propuesta escrita tras el diagnóstico.",
    pdfService: "Servicio",
    pdfAmount: "Desde",
    currency: "Moneda",
    selected: "seleccionados",
  },
  en: {
    categories: "1 · Choose the categories",
    lines: "2 · Tick the services",
    plans: "Monthly plans (optional)",
    hours: "Hours",
    units: "Units",
    summary: "Preliminary quote",
    empty: "Tick one or more services to see the range.",
    oneTime: "One-off range",
    monthly: "Monthly",
    assumption: `The lower value adds up the price list's "from" prices; the upper one applies a ×${QUOTE_UPPER_FACTOR} complexity margin. It is an assumption of this tool, not a tariff.`,
    pdf: "Download PDF",
    whatsapp: "Send on WhatsApp",
    diagnosis: "Take it to the diagnosis",
    remove: "Remove",
    pdfTitle: "Preliminary quote",
    pdfIntro: "An orientative range calculated in the IAZR Lab from the published price list. The final value is confirmed in a written proposal after the diagnosis.",
    pdfService: "Service",
    pdfAmount: "From",
    currency: "Currency",
    selected: "selected",
  },
};

/** Multi-category quote builder: categories → services → a preliminary range in COP or USD, exportable. */
export function QuoteBuilder({ locale, lines, plans, units }: { locale: Locale; lines: QuoteLineOption[]; plans: QuoteLineOption[]; units: UnitOption[] }) {
  const t = T[locale];
  const currency = useCurrency();
  const fmt = (cop: number) => formatPrice(cop, currency, locale);
  const [cats, setCats] = useState<BusinessUnitId[]>(["ia-automatizacion"]);
  const [picked, setPicked] = useState<Record<string, number>>({});

  const all = [...lines, ...plans];
  // Each line shows once, under the first selected category that includes it.
  const seen = new Set<string>();
  const visible = cats.map((c) => {
    const groupItems = lines.filter((l) => l.unitIds.includes(c) && !seen.has(l.id));
    groupItems.forEach((l) => seen.add(l.id));
    return { unit: units.find((u) => u.id === c)!, items: groupItems };
  });

  const items: QuoteItem[] = all.filter((l) => picked[l.id] !== undefined).map((l) => ({ id: l.id, label: l.label, cop: l.cop, unit: l.unit, qty: picked[l.id] }));
  const totals = quoteTotals(items);
  const summary = quoteSummary(items, totals, fmt, locale);

  const toggleCat = (id: BusinessUnitId) => setCats((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  const toggle = (l: QuoteLineOption) =>
    setPicked((p) => {
      const next = { ...p };
      if (next[l.id] !== undefined) delete next[l.id];
      else next[l.id] = l.unit === "Por hora" ? 5 : l.unit === "Por unidad" ? 10 : 1;
      return next;
    });

  const exportPdf = async () => {
    const { buildQuotePdf, downloadPdf } = await import("@/lib/pdf/quote");
    const date = new Intl.DateTimeFormat(locale === "es" ? "es-CO" : "en-US", { dateStyle: "long" }).format(new Date());
    const pdf = buildQuotePdf({
      title: t.pdfTitle,
      date,
      intro: t.pdfIntro,
      columns: { service: t.pdfService, amount: t.pdfAmount },
      rows: items.map((it) => ({
        label: it.label,
        detail: `${pricingUnitLabel[it.unit][locale]}${it.unit === "Por hora" || it.unit === "Por unidad" ? ` × ${effectiveQty(it)}` : ""}`,
        amount: `${fmt(lineTotal(it))}${it.unit === "Por mes" ? (locale === "es" ? "/mes" : "/month") : ""}`,
      })),
      totals: [
        ...(totals.oneTimeLow ? [{ label: t.oneTime, value: `${fmt(totals.oneTimeLow)} – ${fmt(totals.oneTimeHigh)}` }] : []),
        ...(totals.monthly ? [{ label: t.monthly, value: fmt(totals.monthly) }] : []),
      ],
      notes: [t.assumption, pricingNote[locale]],
      contact: `${siteConfig.author.email} · ${siteConfig.author.whatsappDisplay} · iazr.tech`,
    });
    downloadPdf(pdf, locale === "es" ? "cotizacion-preliminar-iazr.pdf" : "iazr-preliminary-quote.pdf");
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-7">
        <h3 className="font-medium">{t.categories}</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {units.map((u) => (
            <button key={u.id} type="button" aria-pressed={cats.includes(u.id)} onClick={() => toggleCat(u.id)} className={cn("chip", cats.includes(u.id) && "chip--on")}>
              <span className="font-mono text-[13px]">{u.code}</span> {u.name}
            </button>
          ))}
        </div>
        <h3 className="mt-8 font-medium">{t.lines}</h3>
        <div className="mt-3 grid gap-6">
          {visible.map((g) =>
            g.items.length ? (
              <fieldset key={g.unit.id}>
                <legend className="t-label text-muted-foreground">
                  {g.unit.code} · {g.unit.name}
                </legend>
                <ul className="mt-2 grid gap-2">
                  {g.items.map((l) => (
                    <LineRow key={l.id} line={l} qty={picked[l.id]} onToggle={() => toggle(l)} onQty={(v) => setPicked((p) => ({ ...p, [l.id]: v }))} fmt={fmt} locale={locale} labels={t} />
                  ))}
                </ul>
              </fieldset>
            ) : null
          )}
          <fieldset>
            <legend className="t-label text-muted-foreground">{t.plans}</legend>
            <ul className="mt-2 grid gap-2">
              {plans.map((l) => (
                <LineRow key={l.id} line={l} qty={picked[l.id]} onToggle={() => toggle(l)} onQty={() => undefined} fmt={fmt} locale={locale} labels={t} />
              ))}
            </ul>
          </fieldset>
        </div>
      </div>

      <aside className="lg:col-span-5">
        <div className="sheet-aside">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-[22px] font-medium tracking-[-0.02em]">{t.summary}</h3>
            <CurrencySwitch label={t.currency} />
          </div>
          {items.length === 0 ? (
            <p className="mt-6 text-muted-foreground">{t.empty}</p>
          ) : (
            <>
              <ul className="mt-5 grid gap-2 text-[15px]">
                {items.map((it) => (
                  <li key={it.id} className="flex items-start justify-between gap-3 border-b border-border pb-2">
                    <span className="min-w-0">
                      {it.label}
                      <span className="block text-[13px] text-muted-foreground">
                        {pricingUnitLabel[it.unit][locale]}
                        {it.unit === "Por hora" || it.unit === "Por unidad" ? ` × ${effectiveQty(it)}` : ""}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <span className="tabular-nums">{fmt(lineTotal(it))}</span>
                      <button type="button" onClick={() => setPicked((p) => { const n = { ...p }; delete n[it.id]; return n; })} className="inline-grid size-8 place-items-center rounded-full hover:bg-secondary" aria-label={`${t.remove}: ${it.label}`}>
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
              <dl className="mt-5 grid gap-3">
                {totals.oneTimeLow ? (
                  <div>
                    <dt className="text-[13px] text-muted-foreground">{t.oneTime}</dt>
                    <dd className="font-display text-[28px] font-semibold leading-tight tracking-[-0.02em]">
                      {fmt(totals.oneTimeLow)} – {fmt(totals.oneTimeHigh)}
                    </dd>
                  </div>
                ) : null}
                {totals.monthly ? (
                  <div>
                    <dt className="text-[13px] text-muted-foreground">{t.monthly}</dt>
                    <dd className="text-[20px] font-semibold">{fmt(totals.monthly)}</dd>
                  </div>
                ) : null}
              </dl>
              <p className="mt-4 text-[13px] text-muted-foreground">{t.assumption}</p>
              <p className="mt-2 text-[13px] text-muted-foreground">{pricingNote[locale]}</p>
              <div className="mt-5 grid gap-2">
                <button type="button" onClick={exportPdf} className="btn btn--secondary">
                  <Download className="size-4" aria-hidden="true" />
                  {t.pdf}
                </button>
                <a href={`${siteConfig.socials.whatsapp}?text=${encodeURIComponent(summary.slice(0, 1500))}`} target="_blank" rel="noopener noreferrer" className="btn btn--secondary">
                  <MessageCircle className="size-4" aria-hidden="true" />
                  {t.whatsapp}
                </a>
                <Link href={`/${locale}/diagnostico?servicio=otro&brief=${encodeURIComponent(summary.slice(0, 1500))}`} className="btn btn--primary">
                  {t.diagnosis}
                </Link>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}

function LineRow({
  line,
  qty,
  onToggle,
  onQty,
  fmt,
  locale,
  labels,
}: {
  line: QuoteLineOption;
  qty: number | undefined;
  onToggle: () => void;
  onQty: (v: number) => void;
  fmt: (cop: number) => string;
  locale: Locale;
  labels: (typeof T)["es"];
}) {
  const on = qty !== undefined;
  const counted = line.unit === "Por hora" || line.unit === "Por unidad";
  return (
    <li className={cn("flex flex-wrap items-center gap-3 rounded-[var(--r-md)] border px-3 py-2.5", on ? "border-[var(--foreground)]" : "border-border")}>
      <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
        <input type="checkbox" checked={on} onChange={onToggle} className="size-5 shrink-0 accent-[var(--c-turquesa)]" />
        <span className="min-w-0">
          <span className="block font-medium leading-snug">{line.label}</span>
          <span className="block text-[13px] text-muted-foreground">
            {fmt(line.cop)} · {pricingUnitLabel[line.unit][locale]}
          </span>
        </span>
      </label>
      {on && counted ? (
        <label className="flex items-center gap-2 text-[14px]">
          {line.unit === "Por hora" ? labels.hours : labels.units}
          <input
            type="number"
            min={1}
            max={500}
            value={qty}
            onChange={(e) => onQty(Math.min(500, Math.max(1, Number(e.target.value) || 1)))}
            className="filter__select h-10 w-20 tabular-nums"
          />
        </label>
      ) : null}
    </li>
  );
}
