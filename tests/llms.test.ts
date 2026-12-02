import { describe, expect, it } from "vitest";

import { buildLlmsTxt, servicePrice } from "@/lib/llms";
import * as route from "@/app/llms.txt/route";
import { units } from "@/lib/data/units";
import { services } from "@/lib/data/servicesCatalog";
import { commercialPackages, formatPrice, recurringPlans } from "@/lib/data/pricingCatalog";
import { unitHighlights } from "@/lib/data/content";
import { featuredProjects } from "@/lib/data/projects";
import { siteConfig } from "@/lib/data/site";

const BASE = "https://iazr.tech";
const text = buildLlmsTxt(BASE);

describe("/llms.txt", () => {
  it("names the firm and the nine units with links", () => {
    expect(text.startsWith("# IA-ZR")).toBe(true);
    for (const u of units) expect(text).toContain(`[${u.code} · ${u.name.es}](${BASE}/es/servicios/${u.slug})`);
  });

  it("lists the key services with the price of their sheet", () => {
    for (const u of units) {
      for (const id of unitHighlights[u.id].featured) {
        const s = services.find((x) => x.id === id)!;
        expect(text).toContain(`[${s.name.es}](${BASE}/es/servicios/${s.id})`);
        expect(text).toContain(servicePrice(s));
        if (s.tariffId !== null) expect(servicePrice(s)).toContain(formatPrice(s.startingPriceCop, "COP", "es"));
      }
    }
  });

  it("lists the plans, packages and real projects", () => {
    for (const p of recurringPlans) expect(text).toContain(`${p.name.es}: desde ${formatPrice(p.fromCop, "COP", "es")} por mes`);
    for (const p of commercialPackages) expect(text).toContain(p.name);
    for (const p of featuredProjects) expect(text).toContain(`[${p.name}](${BASE}/es/proyectos/${p.id})`);
  });

  it("gives the official channels", () => {
    for (const url of Object.values(siteConfig.socials).filter((v) => !v.startsWith("mailto:"))) expect(text).toContain(url);
    expect(text).toContain(siteConfig.author.email);
  });

  it("carries no secrets, env values or broken interpolations", () => {
    expect(text).not.toMatch(/process\.env|NEXT_PUBLIC|sk-[A-Za-z0-9]{8}|undefined|NaN|\[object |null\b/);
  });

  it("is a static plain-text route", async () => {
    expect(route.dynamic).toBe("force-static");
    const res = route.GET();
    expect(res.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect((await res.text()).startsWith("# IA-ZR")).toBe(true);
  });
});
