import Link from "next/link";

import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { fibonacciSphere } from "@/lib/world/neural";
import type { StudioTab } from "@/lib/studio-store";
import { OpsWindow } from "@/components/home/ops-window";
import { TelemetryBar } from "@/components/home/telemetry-bar";
import { ExploreBar } from "@/components/home/explore-bar";

// The studio's demos in tab order (kept here: a server component can't read constants from a client module).
const STUDIO_IDS: StudioTab[] = ["nfc", "agent", "security", "bi", "quote"];

/** Static stand-in for the neural core (no WebGL, reduced motion): the same lattice, flattened. */
function NeuralFallback() {
  const pts = fibonacciSphere(64).filter(([, , z]) => z > -0.2);
  return (
    <svg viewBox="-1.1 -1.1 2.2 2.2" className="size-full" aria-hidden="true">
      <circle r="1" fill="none" stroke="currentColor" strokeWidth="0.006" opacity="0.25" />
      {pts.map(([x, y, z], i) => (
        <circle key={i} cx={x} cy={-y} r={0.012 + z * 0.012} fill="currentColor" opacity={0.25 + z * 0.6} />
      ))}
      <circle r="0.05" fill="var(--c-turquesa)" />
    </svg>
  );
}

/**
 * Section 1, the corporate hero on Negro Piano. The whole section is the
 * WebGL frame: the canvas paints it piano (data-world-clear) and draws the
 * neural core beside the IA-ZR Control window, never behind the words. Until
 * WebGL is ready (or without it) the section paints itself.
 */
export function Hero({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const t = getSiteCopy(locale);
  return (
    <section
      id="inicio"
      data-world-section="hero"
      data-world-frame="hero"
      data-world-clear="#151515"
      className="hero-ground g-night arch-grid relative flex h-[100svh] min-h-[720px] flex-col overflow-hidden pt-[calc(var(--nav)+48px)] max-sm:h-auto max-sm:min-h-0 max-sm:pt-[calc(var(--nav)+32px)]"
    >
      <div className="wrap flex min-h-0 flex-1 flex-col items-center text-center">
        <p className="enter font-mono text-[13px] uppercase tracking-[0.1em] text-[var(--c-turquesa)]">{t.home.heroEyebrow}</p>
        <h1 className="enter t-h1 mt-4 max-w-[20ch]" style={{ "--d": "40ms" } as React.CSSProperties}>
          {t.home.heroTitle}
        </h1>
        <p className="enter t-lead mt-5 max-w-[62ch]" style={{ "--d": "80ms" } as React.CSSProperties}>
          {t.home.heroLead}
        </p>
        <div className="enter btn-row btn-row--stack mt-7 w-full justify-center sm:w-auto" style={{ "--d": "160ms" } as React.CSSProperties}>
          <Link href={`/${locale}/diagnostico`} className="btn btn--primary">
            {t.nav.cta}
            <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
              <path className="m-arrow__stem" d="M1 6h8" />
              <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
            </svg>
          </Link>
          <Link href={`/${locale}/servicios`} className="btn btn--secondary">
            {t.nav.explore}
          </Link>
        </div>
        <div className="enter mt-6 w-full" style={{ "--d": "200ms" } as React.CSSProperties}>
          <ExploreBar
            label={t.home.exploreLabel}
            commands={t.home.exploreCommands}
            tabs={STUDIO_IDS.map((id) => ({ id, label: t.home.studioTabs[id].label }))}
          />
        </div>

        <div
          className="enter lit-frame relative mt-8 w-full min-h-[240px] flex-1 overflow-hidden max-sm:mt-6 max-sm:h-[340px] max-sm:flex-none"
          style={{
            "--d": "240ms",
            maskImage: "linear-gradient(to bottom, var(--c-piano) 82%, transparent)",
            WebkitMaskImage: "linear-gradient(to bottom, var(--c-piano) 82%, transparent)",
          } as React.CSSProperties}
        >
          <div data-neural-anchor className="hero-core" aria-hidden="true">
            <div className="hero-fallback text-foreground">
              <NeuralFallback />
            </div>
          </div>
          <div className="hero-window">
            <div className="float-card">
              <OpsWindow t={dict.hero.window} />
            </div>
          </div>
        </div>
      </div>
      <div className="wrap enter mt-4 pb-4" style={{ "--d": "320ms" } as React.CSSProperties}>
        <TelemetryBar t={dict.telemetry} locale={locale} />
      </div>
    </section>
  );
}
