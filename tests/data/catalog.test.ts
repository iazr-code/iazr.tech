import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { units } from "@/lib/data/units";
import { services, serviceById } from "@/lib/data/servicesCatalog";
import { commercialPackages, convertFromCop, formatPrice, recurringPlans, tariffById, tariffLines, unitStartingPrice } from "@/lib/data/pricingCatalog";
import { projectsCatalog } from "@/lib/data/projectsCatalog";
import { featuredProjects } from "@/lib/data/projects";
import { clientPaths, controlProduct } from "@/lib/data/content";
import { PREFERRED } from "@/lib/lab/advisor";
import { ASSESSMENTS } from "@/lib/lab/assessments";
import { serviceOptionGroups, statusLabel } from "@/lib/data/views";

const PUBLIC = join(process.cwd(), "public");

describe("business units", () => {
  it("are nine, coded U01-U09, with unique ids and slugs", () => {
    expect(units.map((u) => u.code)).toEqual(["U01", "U02", "U03", "U04", "U05", "U06", "U07", "U08", "U09"]);
    expect(new Set(units.map((u) => u.id)).size).toBe(9);
    expect(new Set(units.map((u) => u.slug)).size).toBe(9);
  });
});

describe("service catalogue", () => {
  it("has unique ids, a valid unit and a complete sheet for every service", () => {
    expect(new Set(services.map((s) => s.id)).size).toBe(services.length);
    for (const s of services) {
      expect(units.some((u) => u.id === s.unitId), s.id).toBe(true);
      expect(s.id).toBe(`${s.unitId}/${s.slug}`);
      for (const field of [s.name, s.shortDescription, s.fullDescription, s.estimatedDuration]) {
        expect(field.es.trim(), s.id).not.toBe("");
        expect(field.en.trim(), s.id).not.toBe("");
      }
      expect(s.deliverables.es.length, s.id).toBeGreaterThan(0);
      expect(s.excluded.es.length, s.id).toBeGreaterThan(0);
    }
  });

  it("takes every price from the published price list (or says custom quote)", () => {
    for (const s of services) {
      if (s.tariffId === null) {
        expect(s.startingPriceCop, s.id).toBe(0);
        expect(s.pricingUnit, s.id).toBe("Cotización personalizada");
      } else if (s.tariffId.startsWith("plan:")) {
        const plan = recurringPlans.find((p) => `plan:${p.id}` === s.tariffId);
        expect(plan, s.id).toBeTruthy();
        expect(s.startingPriceCop).toBe(plan!.fromCop);
        expect(s.pricingUnit).toBe("Por mes");
      } else {
        const line = tariffById(s.tariffId);
        expect(line, s.id).toBeTruthy();
        expect(s.startingPriceCop).toBe(line!.fromCop);
        expect(s.pricingUnit).toBe(line!.unit);
      }
    }
  });

  it("gives every unit at least ten services", () => {
    for (const u of units) expect(services.filter((s) => s.unitId === u.id).length, u.id).toBeGreaterThanOrEqual(10);
  });
});

describe("price list", () => {
  it("has 41 lines, 5 monthly plans and 4 packages", () => {
    expect(tariffLines).toHaveLength(41);
    expect(new Set(tariffLines.map((t) => t.id)).size).toBe(41);
    expect(recurringPlans).toHaveLength(5);
    expect(commercialPackages).toHaveLength(4);
  });

  it("converts COP to USD with a clean rounding step", () => {
    expect(convertFromCop(950_000, "COP")).toBe(950_000);
    expect(convertFromCop(950_000, "USD", 4000)).toBe(240);
    expect(convertFromCop(45_000, "USD", 4000)).toBe(11);
    expect(convertFromCop(14_000_000, "USD", 4000)).toBe(3500);
    expect(formatPrice(950_000, "COP", "es")).toBe("$ 950.000 COP");
    expect(formatPrice(950_000, "USD", "en", 4000)).toBe("US$ 240");
  });

  it("gives every unit a starting price", () => {
    for (const u of units) expect(unitStartingPrice(u.id), u.id).toBeTruthy();
  });
});

describe("portfolio", () => {
  it("classifies the nine real projects as in production", () => {
    const real = projectsCatalog.filter((p) => p.isRealClientProject);
    expect(real.map((p) => p.id).sort()).toEqual(featuredProjects.map((p) => p.id).sort());
    for (const p of real) expect(p.status).toBe("En producción");
  });

  it("has unique slugs and at least two cases per unit", () => {
    expect(new Set(projectsCatalog.map((p) => p.slug)).size).toBe(projectsCatalog.length);
    for (const u of units) expect(projectsCatalog.filter((p) => p.unitIds.includes(u.id)).length, u.id).toBeGreaterThanOrEqual(2);
  });

  it("points every cover at a file that exists", () => {
    for (const p of projectsCatalog) expect(existsSync(join(PUBLIC, p.coverImage)), p.coverImage).toBe(true);
  });

  it("never presents a reference case as a real result", () => {
    for (const p of projectsCatalog.filter((x) => !x.isRealClientProject)) {
      expect(["Caso demostrativo", "Prototipo funcional"]).toContain(p.status);
      // Reference cases state an expected impact; working prototypes say they run on this site.
      if (p.status === "Caso demostrativo") expect(p.resultsSummary.es).toMatch(/^Impacto esperado/);
      else expect(p.resultsSummary.es).toMatch(/^Funciona en este sitio/);
    }
  });

  it("labels statuses in both languages", () => {
    expect(statusLabel("En producción", "en")).toBe("In production");
    expect(statusLabel("Caso demostrativo", "en")).toBe("Reference case");
  });
});

describe("cross references", () => {
  it("resolve to real services, tariffs, plans and packages", () => {
    const ids = [...clientPaths.flatMap((p) => p.serviceIds), ...Object.values(PREFERRED).flat(), ...ASSESSMENTS.flatMap((a) => a.serviceIds)];
    for (const id of ids) expect(serviceById(id), id).toBeTruthy();
    for (const p of clientPaths) if (p.packageId) expect(commercialPackages.some((x) => x.id === p.packageId), p.packageId).toBe(true);
    for (const p of controlProduct.plans) {
      expect(recurringPlans.some((r) => r.id === p.recurringPlan), p.id).toBe(true);
      if ("initialTariff" in p && p.initialTariff) expect(tariffById(p.initialTariff), p.id).toBeTruthy();
      if ("initialPackage" in p && p.initialPackage) expect(commercialPackages.some((x) => x.id === p.initialPackage), p.id).toBe(true);
    }
  });

  it("offers every service and package in the diagnosis form", () => {
    const values = serviceOptionGroups("es").flatMap((g) => g.options.map((o) => o.value));
    expect(values).toHaveLength(services.length + commercialPackages.length);
  });
});
