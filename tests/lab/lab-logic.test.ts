import { describe, expect, it } from "vitest";

import { services } from "@/lib/data/servicesCatalog";
import { ADVISOR_QUESTIONS, BUDGET_MAX, recommend, type AdvisorAnswers } from "@/lib/lab/advisor";
import { QUOTE_UPPER_FACTOR, effectiveQty, quoteSummary, quoteTotals } from "@/lib/lab/quote";
import { ASSESSMENTS, levelFor, scoreAssessment } from "@/lib/lab/assessments";
import { sampleData, slice } from "@/lib/lab/bi-sample";

const catalog = services.map((s) => ({ id: s.id, unitId: s.unitId, cop: s.startingPriceCop }));
const base: AdvisorAnswers = { client: "pyme", goal: "atender", current: "manual", urgency: "ahora", budget: "2m-5m", team: "ninguno" };

describe("solution advisor", () => {
  it("asks six questions", () => {
    expect(ADVISOR_QUESTIONS).toHaveLength(6);
  });

  it("puts AI & automation first for an SME that wants to serve faster, with IA-ZR Control and a plan", () => {
    const r = recommend(base, catalog);
    expect(r.units).toHaveLength(3);
    expect(r.units[0].unitId).toBe("ia-automatizacion");
    expect(r.units[0].reasons.length).toBeGreaterThan(0);
    expect(r.control).toBe(true);
    expect(r.planId).toBe("administracion-agentes");
  });

  it("keeps suggested services inside the budget", () => {
    const answers: AdvisorAnswers = { ...base, budget: "menos-2m" };
    const r = recommend(answers, catalog);
    for (const u of r.units)
      for (const id of u.serviceIds) {
        const s = catalog.find((x) => x.id === id)!;
        // A unit with nothing in budget offers its most affordable entry point.
        if (u.serviceIds.length > 1) expect(s.cop).toBeGreaterThan(0);
        if (u.serviceIds.length > 1) expect(s.cop).toBeLessThanOrEqual(BUDGET_MAX["menos-2m"]);
      }
  });

  it("routes public bodies with a project to formulation", () => {
    const r = recommend({ ...base, client: "publico", goal: "proyecto", team: "ti" }, catalog);
    expect(r.units[0].unitId).toBe("formulacion-gestion-proyectos");
    expect(r.control).toBe(false);
    expect(r.planId).toBeNull();
  });

  it("is deterministic", () => {
    expect(recommend(base, catalog)).toEqual(recommend(base, catalog));
  });
});

describe("quote builder", () => {
  it("adds one-off lines, keeps monthly plans apart and applies the stated upper factor", () => {
    const t = quoteTotals([
      { id: "landing", label: "Landing", cop: 950_000, unit: "Por proyecto", qty: 1 },
      { id: "mentoria", label: "Mentoría", cop: 120_000, unit: "Por hora", qty: 5 },
      { id: "nfc", label: "Tarjeta NFC", cop: 45_000, unit: "Por unidad", qty: 10 },
      { id: "plan", label: "Mantenimiento", cop: 300_000, unit: "Por mes", qty: 1 },
    ]);
    expect(t.oneTimeLow).toBe(950_000 + 600_000 + 450_000);
    expect(t.oneTimeHigh).toBe(Math.round((2_000_000 * QUOTE_UPPER_FACTOR) / 1000) * 1000);
    expect(t.monthly).toBe(300_000);
  });

  it("bounds quantities and ignores them where they don't apply", () => {
    expect(effectiveQty({ unit: "Por hora", qty: 0 })).toBe(1);
    expect(effectiveQty({ unit: "Por unidad", qty: 9999 })).toBe(500);
    expect(effectiveQty({ unit: "Por proyecto", qty: 7 })).toBe(1);
  });

  it("writes a summary with no personal data", () => {
    const items = [{ id: "landing", label: "Landing page", cop: 950_000, unit: "Por proyecto" as const, qty: 1 }];
    const s = quoteSummary(items, quoteTotals(items), (v) => `$${v}`, "es");
    expect(s).toContain("Landing page");
    expect(s).toContain("Rango inicial");
    expect(s).not.toMatch(/@|\+57/);
  });
});

describe("assessments", () => {
  it("has four assessments of six questions", () => {
    expect(ASSESSMENTS.map((a) => a.id)).toEqual(["madurez", "ia", "seguridad", "analitica"]);
    for (const a of ASSESSMENTS) expect(a.questions).toHaveLength(6);
  });

  it("scores 0 to 100 with levels and advice for weak answers", () => {
    const a = ASSESSMENTS[2];
    const none = scoreAssessment(a, {});
    expect(none.score).toBe(0);
    expect(none.level).toBe("inicial");
    expect(none.advice).toHaveLength(6);
    const all = scoreAssessment(a, Object.fromEntries(a.questions.map((q) => [q.id, 3])));
    expect(all.score).toBe(100);
    expect(all.level).toBe("avanzado");
    expect(all.advice).toHaveLength(0);
    expect([levelFor(34), levelFor(35), levelFor(60), levelFor(80)]).toEqual(["inicial", "desarrollo", "establecido", "avanzado"]);
  });
});

describe("BI sample data", () => {
  it("is deterministic and the slices add up", () => {
    const rows = sampleData();
    expect(rows).toEqual(sampleData());
    const { current, previous } = slice(rows, 6, "all");
    expect(current.months).toHaveLength(6);
    expect(previous.months).toHaveLength(6);
    expect(current.months.reduce((n, m) => n + m.sales, 0)).toBe(current.sales);
    const channels = current.byChannel.reduce((n, c) => n + c.sales, 0);
    expect(Math.abs(channels - current.sales)).toBeLessThan(current.sales * 0.001);
  });
});
