import type { Locale } from "@/lib/i18n/config";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { serviceViews, unitOptions } from "@/lib/data/views";
import { ServiceCatalogClient } from "@/components/site/service-catalog-client";

/** The full catalogue: light views built on the server, filtered on the client. */
export function ServiceCatalog({ locale }: { locale: Locale }) {
  const copy = getSiteCopy(locale);
  return (
    <ServiceCatalogClient
      locale={locale}
      items={serviceViews(locale)}
      units={unitOptions(locale)}
      labels={{
        search: copy.common.search,
        placeholder: copy.pages.servicesSearch,
        unit: copy.common.unit,
        all: copy.common.all,
        results: copy.common.results,
        noResults: copy.common.noResults,
      }}
    />
  );
}
