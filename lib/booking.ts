import { siteConfig } from "@/lib/data/site";

/**
 * URL de agenda (Cal.com / Calendly) desde NEXT_PUBLIC_BOOKING_URL.
 * Solo se acepta https: cualquier otra cosa (vacío, http, javascript:, data:)
 * activa el fallback de contacto directo y nunca llega a un iframe.
 */
export function resolveBookingUrl(raw: string | undefined, siteUrl = siteConfig.url): string | null {
  const value = raw?.trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    // A booking provider is another site: the site's own address would frame the site inside itself.
    if (url.origin === new URL(siteUrl).origin || /(^|\.)iazr(-tech\.vercel\.app|\.tech)$/.test(url.hostname)) return null;
    return value;
  } catch {
    return null;
  }
}

export const BOOKING_URL = resolveBookingUrl(process.env.NEXT_PUBLIC_BOOKING_URL);
