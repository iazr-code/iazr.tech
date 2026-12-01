"use client";

import { getLenis } from "@/components/providers/providers";
import { openBooking } from "@/lib/booking-store";
import { setCurrency } from "@/lib/currency-store";
import { CURRENCY_RANGES, INPUT_RANGES, fitValue } from "@/lib/roi";
import { roiStore } from "@/lib/roi-store";
import { openCityBusiness } from "@/lib/city/store";
import type { AgentAction } from "@/lib/agent/actions";
import type { Locale } from "@/lib/i18n/config";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(v)));

/** Smooth scroll to a section (Lenis when it runs, native otherwise). */
export function scrollToSection(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(el, { duration: 1.2 });
  else el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

/** Where an action runs: the visitor's language, the current page and the client router. */
export type ActionContext = { locale: Locale; pathname: string; push: (href: string) => void };

/** Scrolls when the section is on this page; otherwise navigates to it (the router scrolls to the hash). */
function go(ctx: ActionContext, path: string, id: string) {
  const target = `/${ctx.locale}${path}`;
  if (ctx.pathname === target) scrollToSection(id);
  else ctx.push(`${target}#${id}`);
}

/** Carries out one action. Runs after the visitor sent the message that asked for it. */
export function runAction(action: AgentAction, ctx: ActionContext): void {
  switch (action.code) {
    case "booking":
      openBooking("assistant");
      return;
    case "roi": {
      const p = action.prefill;
      const current = roiStore.get();
      const currency = p.currency ?? current.currency;
      roiStore.set({
        daily: p.daily ? clamp(p.daily, INPUT_RANGES.daily.min, INPUT_RANGES.daily.max) : current.daily,
        hours: p.hours ? clamp(p.hours, INPUT_RANGES.hours.min, INPUT_RANGES.hours.max) : current.hours,
        currency,
        value: p.value ? fitValue(p.value, currency) : currency === current.currency ? current.value : CURRENCY_RANGES[currency].initial,
        prefilledBy: "agent",
      });
      // The site-wide switch follows the currency the visitor used.
      setCurrency(currency);
      go(ctx, "/lab", "roi");
      return;
    }
    case "quote":
      go(ctx, "/lab", "cotizador");
      return;
    case "case":
      // Every real project has its own sheet at /proyectos/<id>.
      ctx.push(`/${ctx.locale}/proyectos/${action.id}`);
      return;
    case "flow":
      go(ctx, "/lab", "escaner");
      return;
    case "portal":
      go(ctx, "/lab", "portal");
      return;
    case "city": {
      // On the home the city opens the business at once; elsewhere the home opens it from the hash.
      const home = `/${ctx.locale}`;
      if (ctx.pathname === home || ctx.pathname === `${home}/`) {
        openCityBusiness(action.id);
        scrollToSection("inicio");
      } else ctx.push(`${home}#ciudad-${action.id}`);
      return;
    }
  }
}
