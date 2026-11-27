import type { Metadata } from "next";

import { siteConfig } from "@/lib/data/site";
import type { Locale } from "@/lib/i18n/config";

const OG_LOCALE: Record<Locale, string> = { es: "es_CO", en: "en_US" };

/**
 * Full metadata for a localized route: title, description, canonical,
 * hreflang (es, en, x-default), Open Graph and the large Twitter/X card, with
 * the share image generated for the locale.
 */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  absoluteTitle = false,
  type = "website",
}: {
  locale: Locale;
  /** Path after the locale, starting with "/" or empty for the home. */
  path: string;
  title: string;
  description: string;
  absoluteTitle?: boolean;
  type?: "website" | "article" | "profile";
}): Metadata {
  const image = { url: `${siteConfig.url}/${locale}/opengraph-image`, width: 1200, height: 630, alt: "IA-ZR | Ingeniería, IA & Automatización Empresarial" };
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: { es: `/es${path}`, en: `/en${path}`, "x-default": `/en${path}` },
    },
    openGraph: {
      type,
      siteName: "IA-ZR · iazr.tech",
      title: absoluteTitle ? title : `${title} | IA-ZR`,
      description,
      locale: OG_LOCALE[locale],
      alternateLocale: [OG_LOCALE[locale === "es" ? "en" : "es"]],
      url: `/${locale}${path}`,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: absoluteTitle ? title : `${title} | IA-ZR`, description, images: [image.url] },
  };
}
