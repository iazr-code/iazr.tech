"use client";

/**
 * Last-resort screen when the root layout itself fails (it replaces the
 * layout, so it brings its own html, body and inline styles). Branded, in
 * both languages, with a reload and the direct channels instead of the
 * framework's generic "Application error" text.
 */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="es">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#151515", color: "#eee3cc", fontFamily: "system-ui, sans-serif" }}>
        <main style={{ maxWidth: 520, padding: 24 }}>
          <p style={{ margin: 0, fontFamily: "ui-monospace, monospace", fontSize: 13, letterSpacing: "0.08em", color: "#00c2b5" }}>IA-ZR</p>
          <h1 style={{ margin: "12px 0 8px", fontSize: 30, lineHeight: 1.15, fontWeight: 500 }}>Algo no cargó bien · Something did not load</h1>
          <p style={{ margin: 0, color: "#b3aa96", lineHeight: 1.5 }}>
            Recarga la página para continuar. Si sigue ocurriendo, escríbenos. · Reload the page to continue. If it keeps happening, message us.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 24 }}>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{ height: 44, padding: "0 20px", border: 0, borderRadius: 8, background: "#00c2b5", color: "#151515", font: "500 16px system-ui, sans-serif", cursor: "pointer" }}
            >
              Recargar · Reload
            </button>
            <button
              type="button"
              onClick={() => reset()}
              style={{ height: 44, padding: "0 20px", border: "1px solid rgba(238,227,204,0.3)", borderRadius: 8, background: "transparent", color: "#eee3cc", font: "500 16px system-ui, sans-serif", cursor: "pointer" }}
            >
              Reintentar · Try again
            </button>
            <a
              href="https://wa.me/573229132643"
              style={{ height: 44, display: "inline-flex", alignItems: "center", padding: "0 20px", borderRadius: 8, color: "#eee3cc", textDecoration: "underline" }}
            >
              WhatsApp +57 322 913 2643
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
