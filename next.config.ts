import type { NextConfig } from "next";

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  NEXT.CONFIG.TS — Configuración de Next.js 15.
 *
 *  · SIN configuración JavaScript de Tailwind (prohibida por la especificación
 *    v4): la tematización vive íntegra en app/globals.css vía `@theme`.
 *  · React Compiler: la especificación exige eliminar la memorización manual
 *    (useMemo/useCallback). El código del proyecto ya cumple esa directiva;
 *    el flag `experimental.reactCompiler` de Next 15.5 exige además el plugin
 *    babel-plugin-react-compiler y queda reservado para el despliegue en
 *    Next 16 (donde el compilador es estable). No lo activamos aquí.
 *  · PARTIAL PRERENDERING: la ruta `app/page.tsx` exporta `experimental_ppr`.
 *    En las estables de Next 15 (15.4/15.5) Vercel bloquea `experimental.ppr`
 *    (solo disponible en canary). Si despliegas en canary/Next 16, descomenta
 *    la línea marcada abajo para activar el PPR real; sin ella, el <Suspense>
 *    del page.tsx ya transmite el cascarón HTML por streaming.
 * ─────────────────────────────────────────────────────────────────────────────
 */
const isProd = process.env.NODE_ENV === "production";
const originOf = (u?: string) => {
  try {
    return u ? new URL(u).origin : null;
  } catch {
    return null;
  }
};
// Third-party origins the pages talk to, derived from their env vars so the policy follows the configuration.
const posthogHost = originOf(process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com");
const posthogAssets = posthogHost?.replace(/^https:\/\/(us|eu)\.i\./, "https://$1-assets.i.") ?? null;
const bookingOrigin = originOf(process.env.NEXT_PUBLIC_BOOKING_URL);
const list = (...xs: Array<string | null | false>) => xs.filter(Boolean).join(" ");

/**
 * Content-Security-Policy. The pages are statically prerendered, so Next.js's
 * inline bootstrap scripts cannot carry per-request nonces: 'unsafe-inline'
 * stays in script-src while every other directive is closed down to this
 * origin plus the analytics and booking origins in use. Dev adds eval and
 * websockets for Fast Refresh.
 */
const csp = [
  "default-src 'self'",
  `script-src ${list("'self'", "'unsafe-inline'", !isProd && "'unsafe-eval'", posthogAssets)}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src ${list("'self'", posthogHost, posthogAssets, !isProd && "ws: wss:")}`,
  `frame-src ${list("'self'", bookingOrigin)}`,
  "frame-ancestors 'self'",
  "media-src 'self' blob: mediastream:",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
].join("; ");

const nextConfig: NextConfig = {
  // A second local server (verification, a parallel build) can use its own
  // build folder so two processes never write the same .next manifests.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  experimental: {
    // ppr: "incremental", // ← descomentar SOLO en canary / Next 16
  },
  // next/image: los proyectos son imágenes locales (public/) — sin dominios remotos.
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // Este proyecto vive en un workspace con varios lockfiles (raíz + carpeta):
  // anclar el root de trazado evita el warning de inferencia de Next y hace
  // el tracing determinista en el despliegue.
  outputFileTracingRoot: __dirname,
  // Routes renamed in the consultancy restructure keep working.
  async redirects() {
    return [
      { source: "/:locale(es|en)/about", destination: "/:locale/fundador", permanent: true },
      { source: "/:locale(es|en)/recursos", destination: "/:locale/lab", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value:
              "camera=(self), microphone=(self), publickey-credentials-get=(self), publickey-credentials-create=(self), geolocation=(), payment=(), usb=()",
          },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default nextConfig;
