"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import { isPageNavigation } from "@/lib/motion";

export type CursorLabels = { view: string; open: string; drag: string };

const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The site-wide answer to the pointer and to navigation, mounted once in the
 * root layout:
 * - a thin progress bar from an internal link click until the new page is on
 *   screen;
 * - on a fine pointer, a label that follows the cursor over elements marked
 *   `data-cursor="view|open|drag"`;
 * - primary buttons (and `[data-magnetic]`) lean toward the pointer a few
 *   pixels.
 * Nothing moves under reduced motion, and touch screens get none of the
 * pointer effects.
 */
export function InteractionLayer({ labels }: { labels: Record<"es" | "en", CursorLabels> }) {
  const pathname = usePathname();
  const bubble = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState<"idle" | "loading" | "done">("idle");
  const locale = pathname?.startsWith("/en") ? "en" : "es";

  // Progress: an internal link click starts it; the new pathname finishes it.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      if (isPageNavigation(a.href, window.location.href)) setProgress("loading");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  useEffect(() => {
    setProgress((p) => (p === "loading" ? "done" : p));
  }, [pathname]);
  useEffect(() => {
    if (progress === "idle") return;
    const id = window.setTimeout(() => setProgress(progress === "loading" ? "done" : "idle"), progress === "loading" ? 8000 : 520);
    return () => window.clearTimeout(id);
  }, [progress]);

  // The cursor label.
  useEffect(() => {
    const el = bubble.current;
    if (!el || !finePointer()) return;
    let x = -100;
    let y = -100;
    let cx = -100;
    let cy = -100;
    let raf = 0;
    let key = "";
    const tick = () => {
      raf = 0;
      const k = reducedMotion() ? 1 : 0.24;
      cx += (x - cx) * k;
      cy += (y - cy) * k;
      el.style.transform = `translate3d(${(cx + 18).toFixed(1)}px, ${(cy + 20).toFixed(1)}px, 0)`;
      if (Math.abs(x - cx) + Math.abs(y - cy) > 0.4) raf = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      const target = (e.target as Element | null)?.closest?.("[data-cursor]") as HTMLElement | null;
      const next = target?.dataset.cursor ?? "";
      if (next !== key) {
        key = next;
        const text = next ? labels[locale][next as keyof CursorLabels] ?? "" : "";
        el.textContent = text;
        if (text) el.dataset.on = "";
        else delete el.dataset.on;
        if (text && cx < -50) {
          cx = x;
          cy = y;
        }
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const hide = () => {
      key = "";
      delete el.dataset.on;
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [labels, locale]);

  // Magnetic primary buttons.
  useEffect(() => {
    if (!finePointer() || reducedMotion()) return;
    let active: HTMLElement | null = null;
    const release = () => {
      if (active) active.style.translate = "";
      active = null;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const t = (e.target as Element | null)?.closest?.(".btn--primary, [data-magnetic]") as HTMLElement | null;
      if (active && active !== t) release();
      if (!t) return;
      active = t;
      const r = t.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / Math.max(1, r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / Math.max(1, r.height / 2);
      t.style.translate = `${(dx * 6).toFixed(1)}px ${(dy * 4).toFixed(1)}px`;
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("blur", release);
      release();
    };
  }, []);

  return (
    <>
      <div className="route-progress" data-state={progress} aria-hidden="true" />
      <div ref={bubble} className="cursor-label" aria-hidden="true" />
    </>
  );
}
