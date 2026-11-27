import type { LanguageModelV4StreamPart } from "@ai-sdk/provider";
import { createGroq } from "@ai-sdk/groq";
import { streamText, convertToModelMessages } from "ai";
import { MockLanguageModelV4, simulateReadableStream } from "ai/test";

import { buildSystemPrompt, describeActions } from "@/lib/ai/system-prompt";
import { detectLanguage, languageDirective } from "@/lib/ai/language";
import type { Locale } from "@/lib/i18n/config";
import { getActiveModelConfig } from "@/lib/ai/model-config";
import { chatLimiter, getClientIp } from "@/lib/security/rate-limit";
import { parseChatRequest } from "@/lib/validations/chat";
import { units } from "@/lib/data/units";
import { siteConfig } from "@/lib/data/site";
import { formatPrice, recurringPlans, tariffById } from "@/lib/data/pricingCatalog";

// Identificador estable del "parte de texto" del stream simulado.
const DEMO_TEXT_ID = "demo-text-1";

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  ROUTE HANDLER — /api/chat (Motor conversacional, Vercel AI SDK).
 *
 *  · streamText: genera un flujo de respuestas token a token (SSE). El cliente
 *    (useChat) consume cada delta en tiempo real → "latencia nula" percibida.
 *  · System Prompt: se construye desde lib/ai/system-prompt.ts (contexto
 *    sintético del ingeniero inyectado al modelo subyacente).
 *  · Seguridad: rate limit por IP (20 / 10 min) y payload validado con Zod
 *    (lib/validations/chat.ts) antes de tocar el proveedor.
 *  · Proveedor: GROQ (createGroq); modelo vía GROQ_MODEL (ver lib/ai/model-config). Groq entrega latencias de inferencia
 *    extremadamente bajas → streaming casi instantáneo para el usuario.
 *  · Modo demo (sin GROQ_API_KEY): se usa MockLanguageModelV4 + simulateReadableStream
 *    (subpath oficial "ai/test") para devolver un stream predefinido con el
 *    MISMO protocolo de streaming → la UI no conoce la diferencia.
 *
 *  NOTA: streamText convierte internamente los mensajes UI del cliente al
 *  formato del modelo; el contenido de `messages` nunca se interpola en el
 *  system prompt (sin riesgo de prompt injection en las instrucciones).
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const runtime = "nodejs";
// Evita que Next intente cachear el streaming de IA (siempre dinámico).
export const dynamic = "force-dynamic";

const groq = createGroq({
  apiKey: process.env.GROQ_API_KEY,
});

/**
 * Reply used when no GROQ_API_KEY is configured (or Groq fails before
 * streaming). Built from the published catalogue, so it never shows a price
 * that is not on the site, and it always offers the human channels.
 */
function demoReply(lang: Locale): string {
  const fmt = (cop: number) => formatPrice(cop, "COP", lang);
  const control = tariffById("chatbot-basico")?.fromCop ?? 0;
  const monthly = recurringPlans.find((p) => p.id === "soporte-automatizaciones")?.fromCop ?? 0;
  const list = units.map((u) => `${u.code} ${u.name[lang]}`).join(" · ");
  return lang === "es"
    ? [
        "Ahora mismo el asistente en vivo no está conectado, pero te dejo lo esencial de IA-ZR:\n\n",
        `• Nueve líneas de servicio: ${list}.\n`,
        `• IA-ZR Control (agente de IA en WhatsApp, agenda, CRM, NFC y reseñas): implementación desde ${fmt(control)} + plan mensual desde ${fmt(monthly)}.\n`,
        "• Precios de referencia en el tarifario y cotizador en el Lab; el valor final se confirma tras el diagnóstico y los costos de terceros van aparte.\n\n",
        `Escríbenos por WhatsApp al ${siteConfig.author.whatsappDisplay}, al correo ${siteConfig.author.email} o solicita el diagnóstico en ${siteConfig.url}/es/diagnostico y te respondemos en menos de 24 horas hábiles.`,
      ].join("")
    : [
        "The live assistant isn't connected right now, but here is what IA-ZR offers:\n\n",
        `• Nine service lines: ${list}.\n`,
        `• IA-ZR Control (WhatsApp AI agent, booking, CRM, NFC and reviews): implementation from ${fmt(control)} + a monthly plan from ${fmt(monthly)}.\n`,
        "• Reference prices are on the price list and in the Lab's quote builder; the final value is confirmed after the diagnosis and third-party costs are separate.\n\n",
        `Message us on WhatsApp at ${siteConfig.author.whatsappDisplay}, email ${siteConfig.author.email} or request the diagnosis at ${siteConfig.url}/en/diagnostico and we'll reply within 24 business hours.`,
      ].join("");
}

/**
 * Construye un modelo simulado que emite la respuesta demo en fragmentos.
 *
 * Los chunks respetan la especificación LanguageModelV4StreamPart (ai/test):
 *  · "stream-start" → señala el inicio del flujo.
 *  · "text-start" / "text-delta" / "text-end" → emiten el texto con un id
 *    compartido (streamText los agrupa en el parte de texto final).
 *  · "finish" → cierra con reason "stop" y el uso de tokens (formato v4:
 *    inputTokens/outputTokens).
 *
 * simulateReadableStream añade un pequeño retardo entre chunks para que el
 * efecto de "streaming" se perciba igual que con el modelo real.
 */
function buildDemoModel(lang: Locale) {
  const reply = demoReply(lang);
  // Los chunks se tipan explícitamente como LanguageModelV4StreamPart para que
  // el literal no amplíe "stop" a string ni omita campos del usage (v4 exige
  // inputTokens/outputTokens con cacheRead/cacheWrite).
  const chunks: LanguageModelV4StreamPart[] = [
    { type: "stream-start", warnings: [] },
    { type: "text-start", id: DEMO_TEXT_ID },
    { type: "text-delta", id: DEMO_TEXT_ID, delta: reply },
    { type: "text-end", id: DEMO_TEXT_ID },
    {
      type: "finish",
      // v4 exige el objeto completo: reason unificado + raw del proveedor.
      finishReason: { unified: "stop", raw: "stop" },
      usage: {
        inputTokens: { total: 8, noCache: 8, cacheRead: 0, cacheWrite: 0 },
        outputTokens: {
          total: Math.max(1, Math.round(reply.length / 4)),
          text: Math.max(1, Math.round(reply.length / 4)),
          reasoning: 0,
        },
      },
    },
  ];

  return new MockLanguageModelV4({
    doStream: async () => ({
      stream: simulateReadableStream({
        chunks,
        chunkDelayInMs: 24,
      }),
    }),
  });
}

function jsonError(status: number, error: string, headers?: HeadersInit) {
  return Response.json({ error }, { status, headers });
}

export async function POST(req: Request) {
  // 1) Rate limit por IP (antes de leer el cuerpo: barato y protege la cuota).
  const limit = chatLimiter.check(getClientIp(req.headers));
  if (!limit.ok) {
    return jsonError(429, "rate_limited", {
      "Retry-After": String(Math.max(1, Math.ceil(limit.retryAfterMs / 1000))),
    });
  }

  // 2) Validación y saneado del payload (roles, partes de texto, longitudes).
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError(400, "invalid_json");
  }
  const parsed = parseChatRequest(body);
  if (!parsed.ok) return jsonError(parsed.status, parsed.error);

  // Reply in the language the visitor just wrote in; the page language is only the fallback.
  const lastUser = [...parsed.messages].reverse().find((m) => m.role === "user");
  const lastText = lastUser?.parts.map((p) => (p.type === "text" ? p.text : "")).join(" ") ?? "";
  const lang = detectLanguage(lastText) ?? parsed.locale;
  const system = buildSystemPrompt(lang, lastText) + describeActions(parsed.actions, lang) + languageDirective(lang);
  const { provider, model: modelId } = getActiveModelConfig();
  const messages = await convertToModelMessages(parsed.messages);

  // 3) Sin pre-validación del modelo: si Groq falla, onError lo registra y el
  //    cliente muestra su estado de error (ya no se duplica la latencia).
  try {
    const result = streamText({
      model: provider === "groq" ? groq(modelId) : buildDemoModel(lang),
      system,
      messages,
      temperature: 0.6,
      // Modelos de razonamiento (p. ej. gpt-oss): razonamiento acotado y margen
      // de tokens para que la respuesta visible nunca quede vacía.
      maxOutputTokens: 1600,
      providerOptions: { groq: { reasoningEffort: "low" } },
      onError: ({ error: streamError }) => {
        console.warn("[/api/chat] Error dentro del stream:", streamError);
      },
    });
    return result.toUIMessageStreamResponse();
  } catch (error: unknown) {
    console.error("[/api/chat] Error inesperado:", error);
    return streamText({ model: buildDemoModel(lang), system, messages }).toUIMessageStreamResponse();
  }
}
