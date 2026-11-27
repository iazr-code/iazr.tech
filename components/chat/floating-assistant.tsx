"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { MessageSquareText, X } from "lucide-react";

import { isLocale, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { on, PAGE_EVENTS } from "@/lib/events";

// The chat (AI SDK, voice) loads only when the visitor opens the panel.
const TerminalChat = dynamic(() => import("@/components/chat/terminal-chat").then((m) => m.TerminalChat), { ssr: false });

type ChatDict = Dictionary["chat"];

/**
 * The sales assistant on every page: a button at the bottom right opens a
 * panel with the catalogue-grounded chat. It stays mounted across client
 * navigations (it lives in the root layout), so a conversation survives the
 * assistant taking the visitor to another page.
 */
export function FloatingAssistant({ dicts, labels }: { dicts: Record<Locale, ChatDict>; labels: Record<Locale, { open: string; close: string }> }) {
  const pathname = usePathname();
  const seg = pathname.split("/")[1];
  const locale: Locale = isLocale(seg) ? seg : "es";
  const [open, setOpen] = useState(false);
  const [listenFirst, setListenFirst] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
  }, [open]);

  // Command palette "talk to the assistant": open the panel and start dictation.
  useEffect(
    () =>
      on(PAGE_EVENTS.voice, () => {
        if (!openRef.current) setListenFirst(true);
        setOpen(true);
      }),
    []
  );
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
          <TerminalChat dict={dicts[locale]} locale={locale} listenOnMount={listenFirst} />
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
