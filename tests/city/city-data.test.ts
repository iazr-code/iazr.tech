import { describe, expect, it } from "vitest";

import { cityBusinesses } from "@/lib/data/city";
import { cityView } from "@/lib/data/views";
import { serviceById } from "@/lib/data/servicesCatalog";
import { tariffById } from "@/lib/data/pricingCatalog";
import { units } from "@/lib/data/units";

const words = (s: string) => s.trim().split(/\s+/).length;

describe("city data", () => {
  it("has five businesses with three solutions each and unique ids", () => {
    expect(cityBusinesses.map((b) => b.id)).toEqual(["tienda", "restaurante", "clinica", "taller", "oficina"]);
    for (const b of cityBusinesses) expect(b.solutions).toHaveLength(3);
    const ids = cityBusinesses.flatMap((b) => b.solutions.map((s) => `${b.id}/${s.id}`));
    expect(new Set(ids).size).toBe(15);
  });

  it("points every solution at a real service and covers all nine units", () => {
    const covered = new Set<string>();
    for (const b of cityBusinesses)
      for (const s of b.solutions) {
        const service = serviceById(s.serviceId);
        expect(service, s.serviceId).toBeTruthy();
        covered.add(service!.unitId);
      }
    expect([...covered].sort()).toEqual(units.map((u) => u.id).sort());
  });

  it("keeps names and labels short in both languages", () => {
    for (const b of cityBusinesses) {
      expect(words(b.name.es), b.id).toBeLessThanOrEqual(2);
      expect(words(b.name.en), b.id).toBeLessThanOrEqual(2);
      for (const s of b.solutions) {
        expect(words(s.label.es), s.id).toBeLessThanOrEqual(6);
        expect(words(s.label.en), s.id).toBeLessThanOrEqual(6);
      }
    }
  });
});

describe("city view", () => {
  it("prices each solution from its service sheet, and null for a custom quote", () => {
    for (const b of cityView("es"))
      for (const s of b.solutions) {
        const service = serviceById(s.serviceId)!;
        expect(s.priceCop, s.serviceId).toBe(service.tariffId === null ? null : service.startingPriceCop);
      }
    const sensors = cityView("es")
      .find((b) => b.id === "taller")!
      .solutions.find((s) => s.serviceId === "cloud-infraestructura-iot/iot-empresas")!;
    expect(sensors.priceCop).toBeNull();
  });

  it("links each solution to its service sheet in the visitor's language", () => {
    const s = cityView("en")[0].solutions[0];
    expect(s.href).toBe(`/en/servicios/${s.serviceId}`);
  });

  it("writes a WhatsApp brief that names the business and the solution", () => {
    for (const locale of ["es", "en"] as const) {
      const b = cityView(locale).find((x) => x.id === "restaurante")!;
      for (const s of b.solutions) {
        expect(s.brief).toContain(s.label);
        expect(s.brief.toLowerCase()).toContain(b.name.toLowerCase());
      }
    }
  });

  it("sells the landing page from 500.000 COP, as the owner set", () => {
    expect(tariffById("landing")?.fromCop).toBe(500_000);
  });
});
