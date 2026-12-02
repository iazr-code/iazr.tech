import { isLocale, locales } from "@/lib/i18n/config";
import { searchView } from "@/lib/data/views";

/**
 * GET /<locale>/search-index: the hero search index as static JSON (city
 * solutions, catalogue services, studio demos), built once per locale at build
 * time. It takes no input, so like the sitemap it needs no validation or rate
 * limit; the hero loads it only when the visitor starts typing.
 */
export const dynamic = "force-static";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response("Not found", { status: 404 });
  return Response.json(searchView(locale), { headers: { "Cache-Control": "public, max-age=3600, must-revalidate" } });
}
