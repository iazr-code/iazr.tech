"use client";

import { useEffect, type KeyboardEvent } from "react";
import { BarChart3, Bot, Calculator, Nfc, ShieldCheck, type LucideIcon } from "lucide-react";

import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import type { QuickQuoteUnit } from "@/lib/data/views";
import { useStore } from "@/lib/store";
import { STUDIO_TABS, isStudioTab, studioStore, type StudioTab } from "@/lib/studio-store";
import { cn } from "@/lib/utils";
import { NfcLab } from "@/components/lab/nfc-lab";
import { SecurityCheck } from "@/components/lab/security-check";
import { BiDashboard } from "@/components/lab/bi-dashboard";
import { ArchitectureSandbox } from "@/components/home/architecture-sandbox";
import { QuickQuote, type QuickQuoteLabels } from "@/components/home/quick-quote";
import { ChunkBoundary } from "@/components/site/chunk-boundary";
import { ReloadNotice } from "@/components/site/reload-notice";

const ICON: Record<StudioTab, LucideIcon> = { nfc: Nfc, agent: Bot, security: ShieldCheck, bi: BarChart3, quote: Calculator };

export type StudioLabels = {
  tabsLabel: string;
  tabs: Record<StudioTab, { label: string; line: string }>;
  status: Record<StudioTab, { label: string; accent: boolean }>;
};

/**
 * The home's live studio: five demos that work in place (the 3D NFC card,
 * the IA-ZR Control agent, the security radar, the BI dashboard and the quick
 * quote). Only the selected demo is mounted, so the heavy ones (WebGL, charts)
 * cost nothing until chosen; each one sits inside its own error boundary.
 */
export function Studio({
  locale,
  labels,
  sandbox,
  nfc,
  quote,
  quoteLabels,
}: {
  locale: Locale;
  labels: StudioLabels;
  sandbox: Dictionary["tracks"]["sandbox"];
  nfc: { cardCop: number; kitCop: number };
  quote: QuickQuoteUnit[];
  quoteLabels: QuickQuoteLabels;
}) {
  const tab = useStore(studioStore, (s) => s.tab);

  // Deep links such as /es#estudio-bi open that demo.
  useEffect(() => {
    const m = window.location.hash.match(/^#estudio-([a-z]+)/);
    if (m && isStudioTab(m[1])) studioStore.set({ tab: m[1] });
  }, []);

  const onKey = (e: KeyboardEvent, i: number) => {
    const n = STUDIO_TABS.length;
    const next = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i + n - 1) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    studioStore.set({ tab: STUDIO_TABS[next] });
    document.getElementById(`studio-tab-${STUDIO_TABS[next]}`)?.focus();
  };

  const status = labels.status[tab];
  return (
    <div className="studio">
      <div role="tablist" aria-label={labels.tabsLabel} className="studio__tabs">
        {STUDIO_TABS.map((id, i) => {
          const Icon = ICON[id];
          return (
            <button
              key={id}
              id={`studio-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={tab === id}
              aria-controls="studio-panel"
              tabIndex={tab === id ? 0 : -1}
              onClick={() => studioStore.set({ tab: id })}
              onKeyDown={(e) => onKey(e, i)}
              className="studio__tab"
            >
              <Icon className="size-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{labels.tabs[id].label}</span>
            </button>
          );
        })}
      </div>

      <div id="studio-panel" role="tabpanel" aria-labelledby={`studio-tab-${tab}`} className="studio__panel" key={tab}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <p className="text-[15px] text-muted-foreground">{labels.tabs[tab].line}</p>
          <span className={cn("status-pill", status.accent ? "status-pill--accent" : "status-pill--outline")}>{status.label}</span>
        </div>
        <div className="pt-6">
          <ChunkBoundary fallback={(error, reset) => <ReloadNotice error={error} onClose={reset} />}>
            {tab === "nfc" ? (
              <NfcLab locale={locale} cardCop={nfc.cardCop} kitCop={nfc.kitCop} />
            ) : tab === "agent" ? (
              <ArchitectureSandbox t={sandbox} locale={locale} />
            ) : tab === "security" ? (
              <SecurityCheck locale={locale} />
            ) : tab === "bi" ? (
              <BiDashboard locale={locale} />
            ) : (
              <QuickQuote locale={locale} units={quote} labels={quoteLabels} />
            )}
          </ChunkBoundary>
        </div>
      </div>
    </div>
  );
}
