"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, Copy, ExternalLink, X } from "lucide-react";

import { cn } from "@/lib/utils";

export type MachineCopy = {
  label: string;
  human: string;
  machine: string;
  switchLabel: string;
  title: string;
  note: string;
  copy: string;
  copied: string;
  open: string;
  close: string;
  loading: string;
  error: string;
};

/** The text is fetched once, on the first switch to machine mode. */
let cached: Promise<string> | null = null;
const loadText = () =>
  (cached ??= fetch("/llms.txt").then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.text();
  })).catch((e: unknown) => {
    cached = null;
    throw e;
  });

/** Markdown lines get a tone: headings, the summary quote, list items, the rest. */
const tone = (line: string) => (line.startsWith("#") ? "mm-line--h" : line.startsWith(">") ? "mm-line--q" : line.startsWith("- ") ? "mm-line--li" : "");

/**
 * "Humano · Máquina": a switch in the footer that shows the site the way AI
 * agents read it, the /llms.txt text, in a terminal-styled dialog. The text
 * types itself in (instantly under reduced motion); it can be copied or
 * opened as the raw file. Escape, the close button or the switch close it.
 */
export function MachineMode({ copy }: { copy: MachineCopy }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [shown, setShown] = useState(0);
  const [copied, setCopied] = useState(false);

  // The native dialog closes on Escape too: keep the switch in step.
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onClose = () => setOpen(false);
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);

  // Each opening types the text in, about a second end to end.
  useEffect(() => {
    if (!open || !text) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(text.length);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 1000);
      setShown(Math.round(text.length * (1 - (1 - p) ** 2)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    setShown(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open, text]);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(id);
  }, [copied]);

  const show = () => {
    setOpen(true);
    setFailed(false);
    dialog.current?.showModal();
    if (text === null)
      loadText()
        .then(setText)
        .catch(() => setFailed(true));
  };
  const hide = () => dialog.current?.close();

  const copyText = () => {
    if (!text) return;
    navigator.clipboard
      ?.writeText(text)
      .then(() => setCopied(true))
      .catch(() => undefined);
  };

  const visible = text ? text.slice(0, shown) : "";
  const typing = text !== null && shown < text.length;

  return (
    <div className="mm">
      <span className="mm__label" aria-hidden="true">
        {copy.label}
      </span>
      <button type="button" role="switch" aria-checked={open} aria-label={copy.switchLabel} className="mm-switch" onClick={() => (open ? hide() : show())}>
        <span className={cn("mm-switch__opt", !open && "mm-switch__opt--on")}>{copy.human}</span>
        <span className={cn("mm-switch__opt", open && "mm-switch__opt--on")}>{copy.machine}</span>
        <span className="mm-switch__thumb" data-on={open ? "" : undefined} aria-hidden="true" />
      </button>

      <dialog
        ref={dialog}
        className="mm-term"
        aria-labelledby={titleId}
        onClick={(e) => {
          if (e.target === e.currentTarget) hide();
        }}
      >
        <div className="mm-term__bar">
          <span className="mm-term__dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <h2 id={titleId} className="mm-term__title">
            {copy.title}
          </h2>
          <button type="button" className="mm-term__close" aria-label={copy.close} onClick={hide}>
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <p className="mm-term__note">{copy.note}</p>
        <pre className="mm-term__body" tabIndex={0} aria-busy={typing}>
          {failed ? (
            <span className="mm-line--q">{copy.error}</span>
          ) : text === null ? (
            <span className="mm-line--q">{copy.loading}</span>
          ) : (
            visible.split("\n").map((line, i) => (
              <span key={i} className={cn("mm-line", tone(line))}>
                {line}
                {"\n"}
              </span>
            ))
          )}
          <span className="mm-term__caret" aria-hidden="true" />
        </pre>
        <div className="mm-term__actions">
          <button type="button" className="btn btn--primary" onClick={copyText} disabled={!text}>
            {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
            {copied ? copy.copied : copy.copy}
          </button>
          <a href="/llms.txt" target="_blank" rel="noopener" className="btn btn--secondary">
            <ExternalLink className="size-4" aria-hidden="true" />
            {copy.open}
          </a>
        </div>
      </dialog>
    </div>
  );
}
