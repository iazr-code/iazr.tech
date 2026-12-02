"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bot, Briefcase, Factory, MessageCircle, Stethoscope, Store, UtensilsCrossed, X } from "lucide-react";

import type { Locale } from "@/lib/i18n/config";
import type { CityBusinessView } from "@/lib/data/views";
import type { CityBusinessId } from "@/lib/data/city";
import { formatPrice } from "@/lib/data/pricingCatalog";
import { useCurrency } from "@/lib/currency-store";
import { emit, PAGE_EVENTS } from "@/lib/events";
import { cityScreen } from "@/lib/city/screen";
import { closeCity, openCityBusiness, requestKick, useCity } from "@/lib/city/store";
import { cn } from "@/lib/utils";

export type CityCopy = {
  label: string;
  hint: string;
  open: string;
  back: string;
  progress: string;
  want: string;
  sheet: string;
  from: string;
  custom: string;
  perMonth: string;
  done: string;
  doneCta: string;
  kick: string;
  goal: string;
  agent: string;
  projects: string;
};

const ICONS: Record<CityBusinessId, typeof Store> = {
  tienda: Store,
  restaurante: UtensilsCrossed,
  clinica: Stethoscope,
  taller: Factory,
  oficina: Briefcase,
};

const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));

/**
 * The city's DOM layer. Chips are the accessible controls; pins follow the
 * 3D anchors for pointer users (positions come from cityScreen every animation
 * frame, written as transforms: no re-render per frame). The panel lists the
 * three solutions of the open business with the real "desde" price and a
 * WhatsApp button carrying the brief.
 */
export function CityHud({ locale, businesses, copy, whatsapp }: { locale: Locale; businesses: CityBusinessView[]; copy: CityCopy; whatsapp: string }) {
  const focused = useCity((s) => s.focused);
  const transformed = useCity((s) => s.transformed);
  const goals = useCity((s) => s.goals);
  const highlight = useCity((s) => s.highlight);
  const currency = useCurrency();
  const root = useRef<HTMLDivElement>(null);
  const pins = useRef(new Map<string, HTMLElement>());
  const heading = useRef<HTMLHeadingElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [live, setLive] = useState(false);
  const [toast, setToast] = useState(false);
  const [doneOpen, setDoneOpen] = useState(true);
  const lastGoals = useRef(goals);

  // Follow the 3D anchors while the frame is on screen.
  useEffect(() => {
    const frame = root.current?.parentElement;
    if (!frame) return;
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(tick);
    });
    const tick = () => {
      raf = 0;
      const on = cityScreen.live;
      if (on !== (frame.dataset.live === "1")) {
        frame.dataset.live = on ? "1" : "";
        if (!on) delete frame.dataset.live;
        setLive(on);
      }
      pins.current.forEach((el, id) => {
        const a = cityScreen.anchors[id];
        if (!a || !a.visible) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          return;
        }
        el.style.transform = `translate3d(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px, 0)`;
        el.style.opacity = "";
        el.style.pointerEvents = "";
      });
      if (visible) raf = requestAnimationFrame(tick);
    };
    io.observe(frame);
    raf = requestAnimationFrame(tick);
    return () => {
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // A deep link (#ciudad-restaurante) opens that business.
  useEffect(() => {
    const m = window.location.hash.match(/^#ciudad-(\w+)$/);
    const hit = m && businesses.find((b) => b.id === m[1]);
    if (hit) openCityBusiness(hit.id);
  }, [businesses]);

  // Focus moves into the panel when it opens, and back to what opened it when it closes.
  useEffect(() => {
    if (focused) {
      heading.current?.focus({ preventScroll: true });
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") closeCity();
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }
    opener.current?.focus({ preventScroll: true });
    opener.current = null;
  }, [focused]);

  // A goal shows a short toast.
  useEffect(() => {
    if (goals === lastGoals.current) return;
    lastGoals.current = goals;
    setToast(true);
    const id = window.setTimeout(() => setToast(false), 1600);
    return () => window.clearTimeout(id);
  }, [goals]);

  const open = (id: CityBusinessId, from: HTMLElement | null) => {
    // Pins are hidden from assistive tech, so focus comes back to the business's chip instead.
    opener.current = from?.closest(".city-pins") ? (root.current?.querySelector<HTMLElement>(`.city-chip[data-id="${id}"]`) ?? null) : from;
    openCityBusiness(id);
  };
  const pinRef = (id: string) => (el: HTMLElement | null) => {
    if (el) pins.current.set(id, el);
    else pins.current.delete(id);
  };

  const current = businesses.find((b) => b.id === focused) ?? null;
  const allDone = transformed.length === businesses.length;
  const price = (cop: number | null, monthly: boolean) =>
    cop === null ? copy.custom : `${copy.from} ${formatPrice(cop, currency, locale)}${monthly ? ` ${copy.perMonth}` : ""}`;

  return (
    <div ref={root} className={cn("city-hud", live && "city-hud--live", focused && "city-hud--focused")}>
      {/* Pins: pointer duplicates of the chips, positioned over the 3D anchors. */}
      <div className="city-pins" aria-hidden="true">
        {businesses.map((b) => {
          const Icon = ICONS[b.id];
          return (
            <button
              key={b.id}
              ref={pinRef(b.id)}
              type="button"
              tabIndex={-1}
              className={cn("city-pin", transformed.includes(b.id) && "city-pin--done", highlight.includes(b.id) && "city-pin--match")}
              onClick={(e) => open(b.id, e.currentTarget)}
            >
              <span className="city-pin__label">
                <Icon className="size-3.5" aria-hidden="true" />
                {b.name}
              </span>
            </button>
          );
        })}
        <Link ref={pinRef("hq")} href={`/${locale}/proyectos`} tabIndex={-1} className="city-pin city-pin--soft city-pin--hq">
          <span className="city-pin__label">{copy.projects}</span>
        </Link>
        <button ref={pinRef("drone")} type="button" tabIndex={-1} className="city-pin city-pin--soft city-pin--drone" onClick={() => emit(PAGE_EVENTS.assistant)}>
          <span className="city-pin__label">
            <Bot className="size-3.5" aria-hidden="true" />
            {copy.agent}
          </span>
        </button>
        <button ref={pinRef("ball")} type="button" tabIndex={-1} className="city-pin city-pin--soft" onClick={() => requestKick()}>
          <span className="city-pin__label">{copy.kick}</span>
        </button>
      </div>

      {live && !focused && transformed.length === 0 ? (
        <p className="city-hint">
          <span className="city-hint__dot" aria-hidden="true" />
          {copy.hint}
        </p>
      ) : null}

      {toast ? (
        <p className="city-toast" role="status">
          {copy.goal}
        </p>
      ) : null}

      {allDone && !focused && doneOpen ? (
        <div className="city-done g-ivory" role="status">
          <p className="font-medium">{copy.done}</p>
          <Link href={`/${locale}/diagnostico`} className="btn btn--primary mt-3 w-full">
            {copy.doneCta}
          </Link>
          <button type="button" className="city-done__close" aria-label={copy.back} onClick={() => setDoneOpen(false)}>
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {current ? (
        <section className="city-panel g-ivory" aria-labelledby="city-panel-title">
          <div className="city-panel__head">
            <button type="button" className="city-back" onClick={() => closeCity()}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              {copy.back}
            </button>
            <h2 id="city-panel-title" ref={heading} tabIndex={-1} className="city-panel__title">
              {current.name}
            </h2>
          </div>
          <ul className="city-panel__list">
            {current.solutions.map((s) => (
              <li key={s.id} className="city-row">
                <div className="min-w-0">
                  <p className="city-row__label">{s.label}</p>
                  <p className="city-row__price">{price(s.priceCop, s.monthly)}</p>
                </div>
                <div className="city-row__actions">
                  <a href={`${whatsapp}?text=${encodeURIComponent(s.brief)}`} target="_blank" rel="noopener noreferrer" className="city-want">
                    <MessageCircle className="size-3.5" aria-hidden="true" />
                    {copy.want}
                  </a>
                  <Link href={s.href} className="city-sheet">
                    {copy.sheet}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="city-chips" role="group" aria-label={copy.label}>
        <span className="city-chips__label">{copy.label}</span>
        <div className="city-chips__row">
          {businesses.map((b) => {
            const Icon = ICONS[b.id];
            return (
              <button
                key={b.id}
                type="button"
                data-id={b.id}
                className={cn("city-chip", focused === b.id && "city-chip--on", transformed.includes(b.id) && "city-chip--done")}
                aria-pressed={focused === b.id}
                aria-label={fill(copy.open, { name: b.name })}
                onClick={(e) => (focused === b.id ? closeCity() : open(b.id, e.currentTarget))}
              >
                <Icon className="size-4" aria-hidden="true" />
                {b.name}
              </button>
            );
          })}
        </div>
        <p className="city-progress" aria-live="polite">
          {fill(copy.progress, { n: transformed.length })}
        </p>
      </div>
    </div>
  );
}
