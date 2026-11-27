import { beforeEach, describe, expect, it, vi } from "vitest";

let ip = "203.0.113.10";
vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": ip }) }));
vi.mock("@/lib/analytics/lead", () => ({ trackLead: vi.fn(async () => undefined) }));

import { submitDiagnosis } from "@/app/actions/diagnosis";
import { initialDiagnosisState } from "@/lib/diagnosis-state";
import { diagnosisSchema } from "@/lib/validations/diagnosis";

const valid = {
  firstName: "Ana",
  lastName: "Pérez",
  email: "ana@empresa.co",
  phone: "+57 300 000 0000",
  company: "Empresa",
  country: "Colombia",
  clientType: "pyme",
  service: "ia-automatizacion/agentes-ia-whatsapp",
  budget: "2m-5m",
  timeline: "1-3m",
  description: "Queremos responder WhatsApp más rápido y agendar citas.",
  channel: "whatsapp",
  consent: "on",
  locale: "es",
};

const form = (data: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(data)) fd.set(k, v);
  return fd;
};

describe("diagnosis schema", () => {
  it("accepts a complete request", () => {
    expect(diagnosisSchema.safeParse(valid).success).toBe(true);
  });
  it("requires consent, a known service and a real description", () => {
    const r = diagnosisSchema.safeParse({ ...valid, consent: undefined, service: "nope", description: "corto" });
    expect(r.success).toBe(false);
    const keys = r.success ? [] : r.error.issues.map((i) => i.message);
    expect(keys).toEqual(expect.arrayContaining(["consent", "required", "description"]));
  });
});

describe("submitDiagnosis", () => {
  beforeEach(() => {
    delete process.env.RESEND_API_KEY;
  });

  it("never claims delivery without an email provider", async () => {
    ip = "203.0.113.11";
    const r = await submitDiagnosis(initialDiagnosisState, form(valid));
    expect(r).toEqual({ status: "success", message: "not_sent", fieldErrors: null, values: null });
  });

  it("returns field errors for an invalid request", async () => {
    ip = "203.0.113.12";
    const r = await submitDiagnosis(initialDiagnosisState, form({ ...valid, email: "x" }));
    expect(r.status).toBe("error");
    expect(r.fieldErrors?.email).toBeTruthy();
    // The form refills itself from what was sent.
    expect(r.values).toMatchObject({ firstName: "Ana", email: "x", service: "ia-automatizacion/agentes-ia-whatsapp" });
  });

  it("drops bot submissions caught by the honeypot", async () => {
    ip = "203.0.113.13";
    const r = await submitDiagnosis(initialDiagnosisState, form({ ...valid, website: "spam" }));
    expect(r.status).toBe("error");
  });

  it("rate-limits valid submissions per address", async () => {
    ip = "203.0.113.14";
    const results = [];
    for (let i = 0; i < 4; i += 1) results.push(await submitDiagnosis(initialDiagnosisState, form(valid)));
    expect(results[3]).toMatchObject({ status: "error", message: "rate_limited" });
  });
});
