import { z } from "zod";

import { services } from "@/lib/data/servicesCatalog";
import { commercialPackages } from "@/lib/data/pricingCatalog";

/**
 * Diagnosis request: validated on the server (the source of truth) and mirrored
 * in the browser for instant feedback. Error messages are keys the form
 * translates. `website` is a hidden honeypot that must stay empty.
 */

import { budgets, channels, clientTypes, timelines } from "@/lib/diagnosis-options";

export { budgets, channels, clientTypes, timelines };

/** Every value the service select accepts: a catalogue service, a package, IA-ZR Control or "not sure". */
export const serviceValues: string[] = [
  ...services.map((s) => s.id),
  ...commercialPackages.map((p) => `paquete:${p.id}`),
  "iazr-control",
  "otro",
];
const SERVICE_SET = new Set(serviceValues);

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

export const diagnosisSchema = z.object({
  firstName: z.string().trim().min(2, "firstName").max(60, "firstName"),
  lastName: z.string().trim().min(2, "lastName").max(60, "lastName"),
  email: z.email("email").max(160, "email"),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s()-]{7,24}$/, "phone")
    .refine((v) => {
      const digits = v.replace(/\D/g, "").length;
      return digits >= 7 && digits <= 20;
    }, "phone"),
  company: optionalText(120),
  country: optionalText(60),
  clientType: z.enum(clientTypes, { error: "required" }),
  service: z.string().refine((v) => SERVICE_SET.has(v), "required"),
  budget: z.enum(budgets, { error: "required" }),
  timeline: z.enum(timelines, { error: "required" }),
  description: z.string().trim().min(20, "description").max(2000, "description"),
  channel: z.enum(channels, { error: "required" }),
  consent: z.literal("on", { error: "consent" }),
  website: z.string().max(0, "honeypot").optional(),
});

export type DiagnosisInput = z.infer<typeof diagnosisSchema>;

/** Reads a FormData into the raw object the schema expects (empty selects become undefined). */
export function diagnosisFromForm(form: FormData): Record<string, unknown> {
  const get = (k: string) => {
    const v = form.get(k);
    return typeof v === "string" ? v : undefined;
  };
  return {
    firstName: get("firstName") ?? "",
    lastName: get("lastName") ?? "",
    email: get("email") ?? "",
    phone: get("phone") ?? "",
    company: get("company") || undefined,
    country: get("country") || undefined,
    clientType: get("clientType") || undefined,
    service: get("service") ?? "",
    budget: get("budget") || undefined,
    timeline: get("timeline") || undefined,
    description: get("description") ?? "",
    channel: get("channel") || undefined,
    consent: get("consent") || undefined,
    website: get("website") ?? "",
  };
}
