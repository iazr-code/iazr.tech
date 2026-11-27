import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/data/site";
import { locales } from "@/lib/i18n/config";
import { units } from "@/lib/data/units";
import { services } from "@/lib/data/servicesCatalog";
import { projectsCatalog } from "@/lib/data/projectsCatalog";

type Entry = { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" };

/** Every public route, in both languages, with hreflang alternates. */
export const SITEMAP_PATHS: Entry[] = [
  { path: "", priority: 1, changeFrequency: "weekly" },
  { path: "/servicios", priority: 0.9, changeFrequency: "monthly" },
  { path: "/soluciones", priority: 0.9, changeFrequency: "monthly" },
  { path: "/soluciones/iazr-control", priority: 0.9, changeFrequency: "monthly" },
  { path: "/tarifario", priority: 0.8, changeFrequency: "monthly" },
  { path: "/proyectos", priority: 0.8, changeFrequency: "monthly" },
  { path: "/diagnostico", priority: 0.8, changeFrequency: "yearly" },
  { path: "/fundador", priority: 0.8, changeFrequency: "monthly" },
  { path: "/nosotros", priority: 0.7, changeFrequency: "yearly" },
  { path: "/sectores", priority: 0.7, changeFrequency: "yearly" },
  { path: "/lab", priority: 0.7, changeFrequency: "monthly" },
  { path: "/contacto", priority: 0.7, changeFrequency: "yearly" },
  { path: "/metodologia", priority: 0.6, changeFrequency: "yearly" },
  { path: "/faq", priority: 0.6, changeFrequency: "monthly" },
  ...units.map((u) => ({ path: `/servicios/${u.slug}`, priority: 0.8, changeFrequency: "monthly" as const })),
  ...services.map((s) => ({ path: `/servicios/${s.unitId}/${s.slug}`, priority: 0.6, changeFrequency: "monthly" as const })),
  ...projectsCatalog.map((p) => ({ path: `/proyectos/${p.slug}`, priority: p.isRealClientProject ? 0.7 : 0.5, changeFrequency: "yearly" as const })),
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return SITEMAP_PATHS.flatMap(({ path, priority, changeFrequency }) =>
    locales.map((locale) => ({
      url: `${siteConfig.url}/${locale}${path}`,
      lastModified,
      changeFrequency,
      priority,
      alternates: {
        languages: {
          ...Object.fromEntries(locales.map((l) => [l, `${siteConfig.url}/${l}${path}`])),
          "x-default": `${siteConfig.url}/en${path}`,
        },
      },
    }))
  );
}
