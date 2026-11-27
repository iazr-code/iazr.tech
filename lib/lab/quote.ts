import type { PricingUnit } from "@/lib/types/iazr";

/**
 * Quote builder maths. Every amount comes from the published price list
 * ("from" values); the upper end of the range applies one stated assumption,
 * QUOTE_UPPER_FACTOR, that the page shows next to the result.
 */

/** Upper end of the preliminary range = "from" × this factor. An assumption of the builder, not a tariff; it requires the owner's commercial validation. */
export const QUOTE_UPPER_FACTOR = 1.5;

export type QuoteItem = { id: string; label: string; cop: number; unit: PricingUnit; qty: number };

export type QuoteTotals = {
  /** One-off work (per project, per hour × hours, per unit × units). */
  oneTimeLow: number;
  oneTimeHigh: number;
  /** Monthly plans, per month. */
  monthly: number;
  count: number;
};

/** Quantities only apply to hourly and per-unit lines; everything else counts once. */
export function effectiveQty(item: Pick<QuoteItem, "unit" | "qty">): number {
  if (item.unit === "Por hora" || item.unit === "Por unidad") return Math.min(500, Math.max(1, Math.round(item.qty || 1)));
  return 1;
}

export function lineTotal(item: Pick<QuoteItem, "unit" | "qty" | "cop">): number {
  return item.cop * effectiveQty(item);
}

export function quoteTotals(items: QuoteItem[]): QuoteTotals {
  let oneTime = 0;
  let monthly = 0;
  for (const it of items) {
    if (it.cop <= 0) continue;
    if (it.unit === "Por mes") monthly += lineTotal(it);
    else oneTime += lineTotal(it);
  }
  return { oneTimeLow: oneTime, oneTimeHigh: Math.round((oneTime * QUOTE_UPPER_FACTOR) / 1000) * 1000, monthly, count: items.length };
}

/** A plain-text summary for WhatsApp and the diagnosis form (no personal data). */
export function quoteSummary(
  items: QuoteItem[],
  totals: QuoteTotals,
  fmt: (cop: number) => string,
  locale: "es" | "en"
): string {
  const es = locale === "es";
  const lines = items.map((it) => {
    const q = effectiveQty(it);
    const qty = it.unit === "Por hora" ? ` × ${q} h` : it.unit === "Por unidad" ? ` × ${q}` : "";
    return `• ${it.label}${qty}: ${es ? "desde" : "from"} ${fmt(lineTotal(it))}${it.unit === "Por mes" ? (es ? "/mes" : "/month") : ""}`;
  });
  const head = es ? "Hola IA-ZR, armé esta cotización preliminar en el Lab:" : "Hi IA-ZR, I put together this preliminary quote in the Lab:";
  const range = totals.oneTimeLow
    ? `${es ? "Rango inicial" : "One-off range"}: ${fmt(totals.oneTimeLow)} – ${fmt(totals.oneTimeHigh)}`
    : "";
  const monthly = totals.monthly ? `${es ? "Mensual" : "Monthly"}: ${fmt(totals.monthly)}` : "";
  const tail = es ? "Quisiera validar el alcance en un diagnóstico." : "I'd like to confirm the scope in a diagnosis.";
  return [head, ...lines, range, monthly, tail].filter(Boolean).join("\n");
}
