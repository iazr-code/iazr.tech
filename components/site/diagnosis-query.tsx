"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import type { Locale } from "@/lib/i18n/config";
import type { OptionGroup } from "@/lib/data/views";
import { DiagnosisForm } from "@/components/site/diagnosis-form";

const FIXED = new Set(["iazr-control", "otro"]);

function FromQuery({ locale, groups }: { locale: Locale; groups: OptionGroup[] }) {
  const params = useSearchParams();
  const wanted = params.get("servicio") ?? "";
  // Only a value the select offers is preselected; anything else is ignored.
  const known = FIXED.has(wanted) || groups.some((g) => g.options.some((o) => o.value === wanted));
  const service = known ? wanted : "";
  const brief = (params.get("brief") ?? "").slice(0, 1800);
  return <DiagnosisForm key={`${service}:${brief.length}`} locale={locale} groups={groups} defaultService={service} defaultDescription={brief} />;
}

/**
 * The diagnosis form preselected from the query string (?servicio=unit/slug,
 * ?brief=…), as sent by service sheets and the quote builder. The static HTML
 * carries the empty form; the preselection applies once the page hydrates.
 */
export function DiagnosisFormFromQuery({ locale, groups }: { locale: Locale; groups: OptionGroup[] }) {
  return (
    <Suspense fallback={<DiagnosisForm locale={locale} groups={groups} />}>
      <FromQuery locale={locale} groups={groups} />
    </Suspense>
  );
}
