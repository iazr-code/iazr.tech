import { describe, expect, it } from "vitest";

import { DIAGNOSTIC, diagnose, diagnosticBrief, type Answer } from "@/lib/diagnostic";
import { diagnosticView } from "@/lib/data/views";
import { serviceById } from "@/lib/data/servicesCatalog";

const all = (pick: (gapWhen: Answer) => Answer) => Object.fromEntries(DIAGNOSTIC.map((q) => [q.id, pick(q.gapWhen)])) as Record<string, Answer>;
const flip = (a: Answer): Answer => (a === "yes" ? "no" : "yes");

describe("diagnóstico express", () => {
  it("asks six questions, each closed by a real service, in a clear priority order", () => {
    expect(DIAGNOSTIC).toHaveLength(6);
    for (const q of DIAGNOSTIC) expect(serviceById(q.serviceId), q.id).toBeTruthy();
    expect(new Set(DIAGNOSTIC.map((q) => q.priority)).size).toBe(6);
  });

  it("finds no gap and full maturity when every answer is good", () => {
    const r = diagnose(all((g) => flip(g)));
    expect(r.gaps).toEqual([]);
    expect(r.maturity).toBe(100);
  });

  it("recommends the three highest-priority gaps when every answer reveals one", () => {
    const r = diagnose(all((g) => g));
    expect(r.maturity).toBe(0);
    expect(r.top.map((q) => q.priority)).toEqual([1, 2, 3]);
    expect(r.gaps).toHaveLength(6);
  });

  it("counts only the answers given", () => {
    const first = DIAGNOSTIC[0];
    const r = diagnose({ [first.id]: flip(first.gapWhen) });
    expect(r.maturity).toBe(17);
    expect(r.gaps).toEqual([]);
  });

  it("writes a WhatsApp brief with every answer and the solutions wanted", () => {
    const answers = all((g) => g);
    const brief = diagnosticBrief(answers, "es");
    for (const q of DIAGNOSTIC) expect(brief).toContain(q.question.es);
    for (const q of diagnose(answers).top) expect(brief).toContain(q.label.es);
  });

  it("prices each recommendation from its service sheet", () => {
    for (const q of diagnosticView("es")) {
      const s = serviceById(q.serviceId)!;
      expect(q.priceCop, q.id).toBe(s.tariffId === null ? null : s.startingPriceCop);
      expect(q.href).toBe(`/es/servicios/${q.serviceId}`);
    }
  });
});
