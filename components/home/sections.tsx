import type { Locale } from "@/lib/i18n/config";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { controlProduct, type LabModuleStatus } from "@/lib/data/content";
import { commercialPackages, recurringPlans, tariffById } from "@/lib/data/pricingCatalog";
import { CheckList } from "@/components/site/blocks";
import { Price } from "@/components/site/price";

/** The three IA-ZR Control plans with initial and recurring prices from the price list. */
export function ControlPlans({ locale }: { locale: Locale }) {
  const t = getSiteCopy(locale).pages;
  return (
    <ul className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {controlProduct.plans.map((p, i) => {
        const initial = "initialTariff" in p && p.initialTariff ? tariffById(p.initialTariff) : undefined;
        const pack = "initialPackage" in p && p.initialPackage ? commercialPackages.find((x) => x.id === p.initialPackage) : undefined;
        const recurring = recurringPlans.find((r) => r.id === p.recurringPlan);
        return (
          <li key={p.id} className={i === 1 ? "plan-dark plan-dark--featured" : "plan-dark"}>
            <h3 className="font-display text-[22px] font-medium tracking-[-0.02em]">{p.name}</h3>
            <p className="mt-1 text-[15px] text-muted-foreground">{p.for[locale]}</p>
            <dl className="mt-5 grid gap-3 border-t border-border pt-4 text-[15px]">
              <div>
                <dt className="text-[13px] text-muted-foreground">{t.controlInitial}</dt>
                <dd className="font-medium">
                  <Price cop={initial?.fromCop ?? pack?.fromCop ?? 0} unit="Por proyecto" locale={locale} showUnit={false} />
                </dd>
              </div>
              <div>
                <dt className="text-[13px] text-muted-foreground">{t.controlRecurring}</dt>
                <dd className="font-medium">{recurring ? <Price cop={recurring.fromCop} unit="Por mes" locale={locale} /> : null}</dd>
              </div>
            </dl>
            <CheckList items={p.includes[locale]} className="mt-5 text-[15px]" />
          </li>
        );
      })}
    </ul>
  );
}

/** Lab module status → its label key in the site copy. */
export const STATUS_LABEL: Record<LabModuleStatus, "demoLabel" | "simulationLabel" | "conceptLabel" | "productLabel" | "caseLabel"> = {
  demo: "demoLabel",
  simulation: "simulationLabel",
  concept: "conceptLabel",
  product: "productLabel",
  case: "caseLabel",
};
