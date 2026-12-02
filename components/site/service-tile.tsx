import Link from "next/link";

import type { Locale } from "@/lib/i18n/config";
import type { ServiceView } from "@/lib/data/views";
import { Price } from "@/components/site/price";

/** A service card from its light view; used by server pages and the client catalogue. */
export function ServiceTile({ view, locale }: { view: ServiceView; locale: Locale }) {
  return (
    <Link href={view.href} className="service-card lift" data-cursor="open">
      <span className="block font-medium leading-snug">{view.name}</span>
      <span className="mt-1.5 block text-[14px] text-muted-foreground">{view.short}</span>
      <span className="mt-auto block pt-4">
        <Price cop={view.cop} unit={view.unit} locale={locale} className="text-[14px]" />
      </span>
    </Link>
  );
}
