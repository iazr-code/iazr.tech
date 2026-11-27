"use client";

import type { Locale } from "@/lib/i18n/config";
import type { PricingUnit } from "@/lib/types/iazr";
import { formatPrice, pricingUnitLabel } from "@/lib/data/pricingCatalog";
import { setCurrency, useCurrency } from "@/lib/currency-store";
import { cn } from "@/lib/utils";

/** A reference price in the visitor's currency: "Desde $ 950.000 COP · Por proyecto". */
export function Price({
  cop,
  unit,
  locale,
  from = true,
  showUnit = true,
  className,
}: {
  cop: number;
  unit: PricingUnit;
  locale: Locale;
  from?: boolean;
  showUnit?: boolean;
  className?: string;
}) {
  const currency = useCurrency();
  if (unit === "Cotización personalizada" || cop <= 0) {
    return <span className={cn("price", className)}>{pricingUnitLabel["Cotización personalizada"][locale]}</span>;
  }
  return (
    <span className={cn("price", className)}>
      {from ? <span className="price__from">{locale === "es" ? "Desde" : "From"} </span> : null}
      <span className="price__value">{formatPrice(cop, currency, locale)}</span>
      {showUnit ? <span className="price__unit"> · {pricingUnitLabel[unit][locale]}</span> : null}
    </span>
  );
}

/** COP / USD toggle; every Price on the page follows it. */
export function CurrencySwitch({ label, className }: { label: string; className?: string }) {
  const currency = useCurrency();
  return (
    <div role="radiogroup" aria-label={label} className={cn("seg", className)}>
      {(["COP", "USD"] as const).map((c) => (
        <button key={c} type="button" role="radio" aria-checked={currency === c} onClick={() => setCurrency(c)} className="seg__item">
          {c}
        </button>
      ))}
    </div>
  );
}
