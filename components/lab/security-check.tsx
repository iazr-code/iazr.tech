"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2, XCircle } from "lucide-react";

import type { Locale } from "@/lib/i18n/config";
import { ScoreRing } from "@/components/lab/score-ring";

type Finding = { id: string; status: "pass" | "warn" | "fail"; weight: number; earned: number; value: string | null };
type Result = { url: string; status: number; score: number; grade: string; findings: Finding[]; redirects: number; checkedAt: string };

const NAMES: Record<string, { es: string; en: string; fix: { es: string; en: string } }> = {
  https: { es: "Conexión cifrada (HTTPS)", en: "Encrypted connection (HTTPS)", fix: { es: "Sirve el sitio solo por HTTPS y redirige HTTP a HTTPS.", en: "Serve the site over HTTPS only and redirect HTTP to HTTPS." } },
  hsts: { es: "Strict-Transport-Security", en: "Strict-Transport-Security", fix: { es: "Añade «max-age=31536000; includeSubDomains» para forzar HTTPS en el navegador.", en: "Add “max-age=31536000; includeSubDomains” so browsers enforce HTTPS." } },
  csp: { es: "Content-Security-Policy", en: "Content-Security-Policy", fix: { es: "Define una política que limite los orígenes de scripts; evita 'unsafe-inline' o usa nonces.", en: "Define a policy that limits script origins; avoid 'unsafe-inline' or use nonces." } },
  nosniff: { es: "X-Content-Type-Options", en: "X-Content-Type-Options", fix: { es: "Envía «nosniff» para que el navegador no adivine tipos de archivo.", en: "Send “nosniff” so the browser does not guess file types." } },
  framing: { es: "Protección contra clickjacking", en: "Clickjacking protection", fix: { es: "Usa «frame-ancestors» en la CSP o X-Frame-Options: SAMEORIGIN.", en: "Use “frame-ancestors” in the CSP or X-Frame-Options: SAMEORIGIN." } },
  referrer: { es: "Referrer-Policy", en: "Referrer-Policy", fix: { es: "Usa «strict-origin-when-cross-origin» para no filtrar rutas completas.", en: "Use “strict-origin-when-cross-origin” so full paths are not leaked." } },
  permissions: { es: "Permissions-Policy", en: "Permissions-Policy", fix: { es: "Declara qué APIs (cámara, micrófono, geolocalización) puede usar el sitio.", en: "Declare which APIs (camera, microphone, geolocation) the site may use." } },
  disclosure: { es: "Exposición de versiones del servidor", en: "Server version disclosure", fix: { es: "Oculta X-Powered-By y la versión en la cabecera Server.", en: "Hide X-Powered-By and the version in the Server header." } },
};

const T = {
  es: { label: "Dirección del sitio", placeholder: "ejemplo.com", run: "Analizar cabeceras", running: "Analizando…", score: "Puntaje de cabeceras", grade: "Nota", checked: "Revisado", redirects: "redirecciones", value: "Valor recibido", none: "No enviada", honest: "Revisión pasiva de las cabeceras HTTP públicas: no es una prueba de penetración, una auditoría ni una certificación.", errors: { invalid_url: "Escribe una dirección pública válida, por ejemplo ejemplo.com.", blocked_address: "Por seguridad no analizamos direcciones privadas, locales o reservadas.", blocked_redirect: "El sitio redirige a una dirección que no podemos analizar.", too_many_redirects: "El sitio encadena demasiadas redirecciones.", rate_limited: "Hiciste muchas consultas seguidas. Intenta de nuevo en unos minutos.", timeout: "El sitio tardó demasiado en responder.", tls_error: "El certificado HTTPS del sitio no es válido.", unreachable: "No pudimos conectar con el sitio.", generic: "No pudimos completar el análisis." } as Record<string, string> },
  en: { label: "Site address", placeholder: "example.com", run: "Analyse headers", running: "Analysing…", score: "Header score", grade: "Grade", checked: "Checked", redirects: "redirects", value: "Value received", none: "Not sent", honest: "A passive review of the public HTTP headers: not a penetration test, an audit or a certification.", errors: { invalid_url: "Enter a valid public address, for example example.com.", blocked_address: "For security we don't analyse private, local or reserved addresses.", blocked_redirect: "The site redirects to an address we can't analyse.", too_many_redirects: "The site chains too many redirects.", rate_limited: "You've run many checks in a row. Try again in a few minutes.", timeout: "The site took too long to respond.", tls_error: "The site's HTTPS certificate isn't valid.", unreachable: "We couldn't connect to the site.", generic: "We couldn't complete the analysis." } as Record<string, string> },
};

const ICON = { pass: CheckCircle2, warn: AlertTriangle, fail: XCircle } as const;
const STATUS_TEXT = { es: { pass: "Correcto", warn: "Mejorable", fail: "Ausente o débil" }, en: { pass: "Good", warn: "Can improve", fail: "Missing or weak" } };

/** The security posture checker UI: a URL in, a 0-100 radial score and one line per header out. */
export function SecurityCheck({ locale }: { locale: Locale }) {
  const t = T[locale];
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/security-check", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) setError(t.errors[data.error as string] ?? t.errors.generic);
      else setResult(data as Result);
    } catch {
      setError(t.errors.generic);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <form onSubmit={run} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="filter grow">
          <span className="filter__label">{t.label}</span>
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder={t.placeholder} required maxLength={2048} inputMode="url" autoComplete="url" spellCheck={false} className="filter__select w-full" />
        </label>
        <button type="submit" disabled={busy} className="btn btn--primary disabled:opacity-60">
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          {busy ? t.running : t.run}
        </button>
      </form>
      {error ? (
        <p role="alert" className="mt-4 text-destructive">
          {error}
        </p>
      ) : null}
      {result ? (
        <div className="mt-8 grid gap-8 lg:grid-cols-[auto_minmax(0,1fr)]" aria-live="polite">
          <div className="flex flex-col items-center gap-3">
            <ScoreRing score={result.score} label={t.score} caption={`${t.grade} ${result.grade}`} />
            <p className="max-w-[24ch] text-center text-[13px] text-muted-foreground break-all">{result.url}</p>
            <p className="text-[13px] text-muted-foreground">
              HTTP {result.status} · {result.redirects} {t.redirects}
            </p>
          </div>
          <ul className="grid gap-2">
            {result.findings.map((f) => {
              const Icon = ICON[f.status];
              const name = NAMES[f.id];
              return (
                <li key={f.id} className="rounded-[var(--r-md)] border border-border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-2 font-medium">
                      <Icon className={f.status === "pass" ? "size-5 text-success" : f.status === "warn" ? "size-5 text-warning" : "size-5 text-destructive"} aria-hidden="true" />
                      {name?.[locale] ?? f.id}
                    </span>
                    <span className="text-[13px] text-muted-foreground tabular-nums">
                      {STATUS_TEXT[locale][f.status]} · {f.earned}/{f.weight}
                    </span>
                  </div>
                  <p className="mt-1 break-all font-mono text-[12px] text-muted-foreground">
                    {t.value}: {f.value ?? t.none}
                  </p>
                  {f.status !== "pass" && name ? <p className="mt-2 text-[14px]">{name.fix[locale]}</p> : null}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
      <p className="mt-6 text-[14px] text-muted-foreground">{t.honest}</p>
    </div>
  );
}
