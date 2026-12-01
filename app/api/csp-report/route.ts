import { z } from "zod";

import { cspReportLimiter, getClientIp } from "@/lib/security/rate-limit";

/**
 * POST /api/csp-report: receives Content-Security-Policy violation reports
 * (the legacy `report-uri` shape and the Reporting API batch) and writes one
 * compact log line per violation. Nothing is stored or echoed back; URLs lose
 * their query string and fragment so tokens never reach the logs.
 */
export const dynamic = "force-dynamic";

const MAX_BYTES = 16 * 1024;
const TYPES = ["application/csp-report", "application/reports+json", "application/json"];

const text = (max: number) => z.string().max(max).optional();
const count = z.coerce.number().int().nonnegative().optional();

const legacyReport = z.object({
  "csp-report": z.object({
    "document-uri": text(2048),
    "violated-directive": text(256),
    "effective-directive": text(256),
    "blocked-uri": text(2048),
    "source-file": text(2048),
    "line-number": count,
    "column-number": count,
    disposition: text(32),
  }),
});

const batchReport = z
  .array(
    z.object({
      type: z.string().max(64),
      body: z.object({
        documentURL: text(2048),
        effectiveDirective: text(256),
        blockedURL: text(2048),
        sourceFile: text(2048),
        lineNumber: count,
        columnNumber: count,
        disposition: text(32),
      }),
    })
  )
  .min(1)
  .max(20);

type Violation = { directive?: string; blocked?: string; document?: string; source?: string; line?: number; column?: number; disposition?: string };

/** Keeps origin and path only; keywords such as `inline` or `eval` pass through. */
function clean(value: string | undefined): string {
  if (!value) return "-";
  try {
    const url = new URL(value);
    return `${url.origin}${url.pathname}`.slice(0, 200);
  } catch {
    return value.replace(/[?#].*$/, "").slice(0, 200);
  }
}

function toViolations(json: unknown): Violation[] | null {
  const legacy = legacyReport.safeParse(json);
  if (legacy.success) {
    const r = legacy.data["csp-report"];
    return [
      {
        directive: r["effective-directive"] ?? r["violated-directive"],
        blocked: r["blocked-uri"],
        document: r["document-uri"],
        source: r["source-file"],
        line: r["line-number"],
        column: r["column-number"],
        disposition: r.disposition,
      },
    ];
  }
  const batch = batchReport.safeParse(json);
  if (batch.success) {
    return batch.data
      .filter((r) => r.type === "csp-violation")
      .map(({ body: b }) => ({
        directive: b.effectiveDirective,
        blocked: b.blockedURL,
        document: b.documentURL,
        source: b.sourceFile,
        line: b.lineNumber,
        column: b.columnNumber,
        disposition: b.disposition,
      }));
  }
  return null;
}

export async function POST(req: Request) {
  const type = (req.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (!TYPES.includes(type)) return new Response(null, { status: 415 });
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES) return new Response(null, { status: 413 });
  if (!cspReportLimiter.check(getClientIp(req.headers)).ok) return new Response(null, { status: 429 });

  const raw = await req.text();
  if (new TextEncoder().encode(raw).length > MAX_BYTES) return new Response(null, { status: 413 });
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return new Response(null, { status: 400 });
  }
  const violations = toViolations(json);
  if (!violations) return new Response(null, { status: 400 });

  for (const v of violations) {
    const where = v.source ? `${clean(v.source)}:${v.line ?? "?"}:${v.column ?? "?"}` : "-";
    console.warn(`[csp] ${v.directive ?? "?"} blocked=${clean(v.blocked)} page=${clean(v.document)} at=${where} ${v.disposition ?? ""}`.trim());
  }
  return new Response(null, { status: 204 });
}
