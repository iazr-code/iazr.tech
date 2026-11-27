"use server";

import { headers } from "next/headers";

import { echoDiagnosis, type DiagnosisState } from "@/lib/diagnosis-state";
import { diagnosisFromForm, diagnosisSchema } from "@/lib/validations/diagnosis";
import { serviceById } from "@/lib/data/servicesCatalog";
import { commercialPackages } from "@/lib/data/pricingCatalog";
import { siteConfig } from "@/lib/data/site";
import { DEFAULT_FROM, sendEmail } from "@/lib/email";
import { trackLead } from "@/lib/analytics/lead";
import { contactAttemptLimiter, contactLimiter, getClientIp } from "@/lib/security/rate-limit";
import { isLocale, type Locale } from "@/lib/i18n/config";

/** Human label for the selected service value. */
function serviceLabel(value: string, locale: Locale = "es"): string {
  if (value === "otro") return locale === "es" ? "Aún no lo sé" : "Not sure yet";
  if (value === "iazr-control") return "IA-ZR Control";
  if (value.startsWith("paquete:")) return commercialPackages.find((p) => `paquete:${p.id}` === value)?.name ?? value;
  return serviceById(value)?.name[locale] ?? value;
}

/**
 * Diagnosis request (React 19 Server Action):
 * 1. Raw-attempt rate limit (anti-spam), then strict Zod validation.
 * 2. Valid-submission rate limit (3 per 10 min per IP) and honeypot guard.
 * 3. With RESEND_API_KEY the request is emailed to IA-ZR (reply-to the
 *    visitor). Without it nothing is delivered, so the action says so
 *    ("not_sent") and the form offers WhatsApp instead of a false success.
 * 4. Conversion telemetry without personal data (best effort).
 */
export async function submitDiagnosis(_prev: DiagnosisState, formData: FormData): Promise<DiagnosisState> {
  const ip = getClientIp(await headers());
  const values = echoDiagnosis(formData);
  if (!contactAttemptLimiter.check(ip).ok) return { status: "error", message: "rate_limited", fieldErrors: null, values };

  const parsed = diagnosisSchema.safeParse(diagnosisFromForm(formData));
  if (!parsed.success) {
    return { status: "error", message: "invalid", fieldErrors: parsed.error.flatten().fieldErrors, values };
  }
  const data = parsed.data;
  if (data.website) return { status: "error", message: "honeypot", fieldErrors: null, values: null };
  if (!contactLimiter.check(ip).ok) return { status: "error", message: "rate_limited", fieldErrors: null, values };

  const localeField = formData.get("locale");
  const locale: Locale = isLocale(localeField) ? localeField : "es";
  const service = serviceLabel(data.service, "es");

  await trackLead({ email: data.email, company: data.company, service: data.service, budget: data.budget, serviceLabel: service });

  if (!process.env.RESEND_API_KEY) return { status: "success", message: "not_sent", fieldErrors: null, values: null };

  const from = process.env.RESEND_FROM ?? DEFAULT_FROM;
  try {
    await sendEmail({
      from,
      to: siteConfig.author.email,
      replyTo: data.email,
      subject: `[IA-ZR] Diagnóstico: ${service} — ${data.firstName} ${data.lastName}`,
      text: [
        `Nombre: ${data.firstName} ${data.lastName}`,
        `Correo: ${data.email}`,
        `Teléfono/WhatsApp: ${data.phone}`,
        `Empresa: ${data.company ?? "—"}`,
        `País: ${data.country ?? "—"}`,
        `Tipo de cliente: ${data.clientType}`,
        `Servicio: ${service} (${data.service})`,
        `Presupuesto: ${data.budget}`,
        `Plazo: ${data.timeline}`,
        `Canal preferido: ${data.channel}`,
        `Idioma: ${locale}`,
        "",
        data.description,
      ].join("\n"),
    });
  } catch (error) {
    console.error("[IA-ZR·diagnóstico] Error de envío:", error);
    return { status: "error", message: "delivery_failed", fieldErrors: null, values };
  }
  return { status: "success", message: "sent", fieldErrors: null, values: null };
}
