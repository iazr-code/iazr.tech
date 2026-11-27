import type { Locale } from "@/lib/i18n/config";
import { serviceOptionGroups } from "@/lib/data/views";
import { DiagnosisForm } from "@/components/site/diagnosis-form";
import { DiagnosisFormFromQuery } from "@/components/site/diagnosis-query";

/** The diagnosis form with its service choices built on the server. */
export function Diagnosis({ locale, fromQuery = false }: { locale: Locale; fromQuery?: boolean }) {
  const groups = serviceOptionGroups(locale);
  return fromQuery ? <DiagnosisFormFromQuery locale={locale} groups={groups} /> : <DiagnosisForm locale={locale} groups={groups} />;
}
