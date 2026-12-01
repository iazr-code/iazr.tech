import Link from "next/link";

import type { Locale } from "@/lib/i18n/config";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { cityView } from "@/lib/data/views";
import { siteConfig } from "@/lib/data/site";
import { CityHud } from "@/components/home/city-hud";

/**
 * Section 1: the MiPyme city. The section is the dark "hero" frame (the
 * canvas paints it piano once WebGL is ready); inside it, the city frame
 * gets its own scene and camera. The words sit in their own column and
 * never over the city. Without WebGL the poster and the chips still work.
 */
export function Hero({ locale }: { locale: Locale }) {
  const t = getSiteCopy(locale);
  return (
    <section id="inicio" data-world-section="hero" data-world-frame="hero" data-world-clear="#151515" className="hero-ground g-night city-hero">
      <div className="city-hero__grid" aria-hidden="true" />
      <div className="wrap city-hero__copy">
        <p className="enter font-mono text-[13px] uppercase tracking-[0.1em] text-[var(--c-turquesa)]">{t.home.heroEyebrow}</p>
        <h1 className="enter t-h1 mt-4" style={{ "--d": "40ms" } as React.CSSProperties}>
          {t.home.heroTitle}
        </h1>
        <p className="enter t-lead mt-5" style={{ "--d": "80ms" } as React.CSSProperties}>
          {t.home.heroLead}
        </p>
        <div className="enter btn-row btn-row--stack mt-7" style={{ "--d": "160ms" } as React.CSSProperties}>
          <Link href={`/${locale}/diagnostico`} className="btn btn--primary">
            {t.nav.cta}
            <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
              <path className="m-arrow__stem" d="M1 6h8" />
              <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
            </svg>
          </Link>
          <Link href={`/${locale}/servicios`} className="btn btn--secondary">
            {t.nav.explore}
          </Link>
        </div>
      </div>
      <div className="city-frame enter" data-world-frame="city" data-world-clear="#151515" style={{ "--d": "220ms" } as React.CSSProperties}>
        <div className="city-poster" aria-hidden="true" />
        <CityHud locale={locale} businesses={cityView(locale)} copy={t.home.city} whatsapp={siteConfig.socials.whatsapp} />
      </div>
    </section>
  );
}
