"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { usePathname } from "next/navigation";
import { Loader2, MessageSquareText, RefreshCw, X } from "lucide-react";

import { isLocale, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { on, PAGE_EVENTS } from "@/lib/events";
import { importWithRetry, isChunkError } from "@/lib/lazy";
import { siteConfig } from "@/lib/data/site";
import { ChunkBoundary } from "@/components/site/chunk-boundary";

type ChatDict = Dictionary["chat"];
type ChatComponent = ComponentType<{ dict: ChatDict; locale: Locale; listenOnMount?: boolean }>;

const T = {
  es: {
    loading: "Cargando el asistente…",
    staleTitle: "Hay una versión nueva del sitio",
    staleBody: "Recarga la página para usar el asistente actualizado.",
    failTitle: "El asistente no se pudo cargar",
    failBody: "Revisa tu conexión e inténtalo de nuevo, o escríbenos directamente.",
    reload: "Recargar página",
    retry: "Reintentar",
    whatsapp: "WhatsApp",
  },
  en: {
    loading: "Loading the assistant…",
    staleTitle: "There is a new version of the site",
    staleBody: "Reload the page to use the updated assistant.",
    failTitle: "The assistant could not load",
    failBody: "Check your connection and try again, or message us directly.",
    reload: "Reload page",
    retry: "Try again",
    whatsapp: "WhatsApp",
  },
};

/** What the panel shows when the chat code or the chat itself fails: never a crashed page. */
function AssistantFallback({ locale, error, onRetry }: { locale: Locale; error: Error; onRetry: () => void }) {
  const t = T[locale];
  const stale = isChunkError(error);
  return (
    <div role="alert" className="g-night window flex h-full w-full flex-col justify-center gap-4 p-6">
      <p className="font-display text-[22px] font-medium leading-tight">{stale ? t.staleTitle : t.failTitle}</p>
      <p className="text-[15px] text-muted-foreground">{stale ? t.staleBody : t.failBody}</p>
      <div className="flex flex-wrap gap-2">
        {stale ? (
          <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>
            <RefreshCw className="size-4" aria-hidden="true" />
            {t.reload}
          </button>
        ) : (
          <button type="button" className="btn btn--primary" onClick={onRetry}>
            <RefreshCw className="size-4" aria-hidden="true" />
            {t.retry}
          </button>
        )}
        <a href={siteConfig.socials.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn--secondary">
          {t.whatsapp}
        </a>
        <a href={siteConfig.socials.email} className="btn btn--secondary">
          {siteConfig.author.email}
        </a>
      </div>
    </div>
  );
}

/**
 * The sales assistant on every page: a button at the bottom right opens a
 * panel with the catalogue-grounded chat. It lives in the root layout, so a
 * conversation survives client navigations. The chat code loads on first open
 * with one retry; a failed or stale chunk (a tab open across a deployment)
 * shows a recovery panel instead of crashing the app, and any render error in
 * the chat stays inside its boundary.
 */
export function FloatingAssistant({ dicts, labels }: { dicts: Record<Locale, ChatDict>; labels: Record<Locale, { open: string; close: string }> }) {
  const pathname = usePathname();
  const seg = pathname.split("/")[1];
  const locale: Locale = isLocale(seg) ? seg : "es";
  const [open, setOpen] = useState(false);
  const [listenFirst, setListenFirst] = useState(false);
  const [Chat, setChat] = useState<ChatComponent | null>(null);
  const [loadError, setLoadError] = useState<Error | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
  }, [open]);

  // Load the chat code the first time the panel opens (and again after "Try again").
  useEffect(() => {
    if (!open || Chat || loadError) return;
    let alive = true;
    importWithRetry(() => import("@/components/chat/terminal-chat"))
      .then((m) => {
        if (alive) setChat(() => m.TerminalChat as ChatComponent);
      })
      .catch((e: unknown) => {
        if (alive) setLoadError(e instanceof Error ? e : new Error(String(e)));
      });
    return () => {
      alive = false;
    };
  }, [open, Chat, loadError]);

  // Command palette "talk to the assistant": open the panel and start dictation.
  useEffect(
    () =>
      on(PAGE_EVENTS.voice, () => {
        if (!openRef.current) setListenFirst(true);
        setOpen(true);
      }),
    []
  );
  // The city's drone (and any page part) can open the panel.
  useEffect(() => on(PAGE_EVENTS.assistant, () => setOpen(true)), []);
  // Old links and the PWA shortcut (#asistente) open the panel.
  useEffect(() => {
    if (window.location.hash === "#asistente") setOpen(true);
  }, [pathname]);
  // Escape closes and returns focus to the button.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const l = labels[locale];
  return (
    <>
      {open ? (
        <div id="assistant-panel" role="dialog" aria-label={dicts[locale].title} className="assistant-panel" data-lenis-prevent>
          {loadError ? (
            <AssistantFallback locale={locale} error={loadError} onRetry={() => setLoadError(null)} />
          ) : Chat ? (
            <ChunkBoundary fallback={(error, reset) => <AssistantFallback locale={locale} error={error} onRetry={reset} />}>
              <Chat dict={dicts[locale]} locale={locale} listenOnMount={listenFirst} />
            </ChunkBoundary>
          ) : (
            <div className="g-night window flex h-full w-full items-center justify-center gap-3 text-muted-foreground" aria-live="polite">
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
              {T[locale].loading}
            </div>
          )}
        </div>
      ) : null}
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="assistant-panel"
        onClick={() => {
          setListenFirst(false);
          setOpen((o) => !o);
        }}
        className="assistant-fab"
      >
        {open ? <X className="size-5" aria-hidden="true" /> : <MessageSquareText className="size-5" aria-hidden="true" />}
        <span className={open ? "sr-only" : "max-sm:sr-only"}>{open ? l.close : l.open}</span>
      </button>
    </>
  );
}
