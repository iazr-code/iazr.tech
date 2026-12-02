"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Bot, MapPin, Play, Search } from "lucide-react";

import type { Locale } from "@/lib/i18n/config";
import { match, type SearchEntry, type SearchHit } from "@/lib/search/match";
import { placeList, type ListPlacement } from "@/lib/search/placement";
import { formatPrice } from "@/lib/data/pricingCatalog";
import { useCurrency } from "@/lib/currency-store";
import { openCityBusiness, setCityHighlight } from "@/lib/city/store";
import { isStudioTab, openStudio } from "@/lib/studio-store";
import { askAssistant } from "@/lib/assistant-store";
import { emit, PAGE_EVENTS } from "@/lib/events";
import { cn } from "@/lib/utils";

export type HeroSearchCopy = {
  label: string;
  placeholder: string;
  suggestions: string[];
  ask: string;
  none: string;
  from: string;
  custom: string;
  perMonth: string;
  go: string;
};

const indexes: Partial<Record<Locale, Promise<SearchEntry[]>>> = {};
/** The index loads once per locale, on the first keystroke or focus. */
const loadIndex = (locale: Locale) =>
  (indexes[locale] ??= fetch(`/${locale}/search-index`)
    .then((r) => (r.ok ? (r.json() as Promise<SearchEntry[]>) : []))
    .catch(() => []));

const ICON = { city: MapPin, service: Search, demo: Play } as const;

/**
 * Where the list fits from 640px up. The hero clips its overflow, so a list hanging past the hero's
 * bottom edge loses its last rows; this picks the side with room. Phones return null and keep the
 * CSS list: makeRoom lifts the field there instead.
 */
const measure = (box: HTMLElement | null): ListPlacement | null => {
  if (!box || window.innerWidth < 640) return null;
  const field = box.getBoundingClientRect();
  let clip: DOMRect | null = null;
  for (let el = box.parentElement; el && el !== document.body; el = el.parentElement) {
    if (getComputedStyle(el).overflowY !== "visible") {
      clip = el.getBoundingClientRect();
      break;
    }
  }
  const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav")) || 56;
  return placeList({
    fieldTop: field.top,
    fieldBottom: field.bottom,
    clipTop: clip ? clip.top : -Infinity,
    clipBottom: clip ? clip.bottom : Infinity,
    navBottom: nav,
    viewport: window.innerHeight,
    // Mirrors .hero-search__list { max-height: min(60vh, 440px) }.
    tallest: Math.min(window.innerHeight * 0.6, 440),
  });
};

/** Keeps the current placement when nothing changed, so scrolling does not re-render the list. */
const keep = (next: ListPlacement | null) => (prev: ListPlacement | null) =>
  prev && next && prev.side === next.side && prev.max === next.max ? prev : next;

/**
 * "¿Qué quieres lograr?": a local, instant search over the city solutions, the
 * catalogue and the studio demos. Matching businesses light up in the 3D city
 * while the visitor types; Enter opens the best result; the last option hands
 * the question to the assistant. An accessible combobox (arrows, Enter, Esc).
 */
export function HeroSearch({
  locale,
  copy,
}: {
  locale: Locale;
  copy: HeroSearchCopy;
}) {
  const router = useRouter();
  const currency = useCurrency();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState<SearchEntry[] | null>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [placement, setPlacement] = useState<ListPlacement | null>(null);

  const warm = () => {
    if (!index) void loadIndex(locale).then(setIndex);
  };

  // On a phone the list needs room under the field: once the keyboard is up, lift the field toward the top.
  const makeRoom = () => {
    window.setTimeout(() => {
      const box = boxRef.current;
      if (!box || window.innerWidth >= 640) return;
      const viewport = window.visualViewport?.height ?? window.innerHeight;
      const r = box.getBoundingClientRect();
      // The list is at most min(52svh, 420px) tall (see .hero-search__list), 8px under the field.
      if (viewport - r.bottom >= Math.min(window.innerHeight * 0.52, 420) + 16) return;
      const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav")) || 56;
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollBy({ top: r.top - nav - 16, behavior: calm ? "auto" : "smooth" });
    }, 300);
  };

  const hits: SearchHit[] =
    index && query.trim().length >= 2 ? match(query, index) : [];
  const options = query.trim().length >= 2 ? hits.length + 1 : 0;

  // Matching businesses light up in the city while the visitor types.
  useEffect(() => {
    const ids = [
      ...new Set(
        hits
          .filter((h) => h.kind === "city" && h.business)
          .map((h) => h.business!),
      ),
    ].slice(0, 3);
    setCityHighlight(ids);
  });
  useEffect(() => () => setCityHighlight([]), []);

  const price = (h: SearchHit) =>
    h.kind === "demo"
      ? ""
      : h.priceCop === null
        ? copy.custom
        : `${copy.from} ${formatPrice(h.priceCop, currency, locale)}${h.monthly ? ` ${copy.perMonth}` : ""}`;

  const choose = (i: number) => {
    const hit = hits[i];
    setOpen(false);
    if (!hit) {
      askAssistant(query);
      emit(PAGE_EVENTS.assistant);
      return;
    }
    if (hit.kind === "city" && hit.business) {
      openCityBusiness(hit.business);
      const frame = document.querySelector(".city-frame");
      if (frame && frame.getBoundingClientRect().top > window.innerHeight * 0.5)
        frame.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    if (hit.kind === "demo" && hit.tab && isStudioTab(hit.tab)) {
      openStudio(hit.tab);
      return;
    }
    router.push(hit.href);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" && options) {
      e.preventDefault();
      setOpen(true);
      setActive((a) => (a + 1) % options);
    } else if (e.key === "ArrowUp" && options) {
      e.preventDefault();
      setOpen(true);
      setActive((a) => (a - 1 + options) % options);
    } else if (e.key === "Enter" && options) {
      e.preventDefault();
      choose(active);
    } else if (e.key === "Escape") {
      // Chrome clears a search field on Escape: the first press only closes the list and keeps the words.
      if (open && options) {
        e.preventDefault();
        setOpen(false);
      } else setQuery("");
    }
  };

  const showList = open && options > 0;
  const optionId = (i: number) => `${listId}-o${i}`;

  // Placed before paint, so the list never flashes on the wrong side; a scroll or resize places it again.
  useLayoutEffect(() => {
    if (!showList) return;
    const update = () => setPlacement(keep(measure(boxRef.current)));
    update();
    let frame = 0;
    const again = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", again, { passive: true });
    window.addEventListener("resize", again);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", again);
      window.removeEventListener("resize", again);
    };
  }, [showList]);

  return (
    <div className="hero-search">
      <label htmlFor={`${listId}-input`} className="hero-search__label">
        {copy.label}
      </label>
      <div ref={boxRef} className="hero-search__box">
        <div className="hero-search__field">
          <Search
            className="size-[18px] shrink-0 opacity-70"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id={`${listId}-input`}
            type="search"
            role="combobox"
            aria-expanded={showList}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={showList ? optionId(active) : undefined}
            autoComplete="off"
            enterKeyHint="search"
            className="hero-search__input"
            placeholder={copy.placeholder}
            value={query}
            maxLength={120}
            onFocus={() => {
              warm();
              setOpen(true);
              makeRoom();
            }}
            onBlur={() => window.setTimeout(() => setOpen(false), 120)}
            onChange={(e) => {
              warm();
              setQuery(e.target.value);
              setActive(0);
              setOpen(true);
            }}
            onKeyDown={onKeyDown}
          />
          <button
            type="button"
            className="hero-search__go"
            aria-label={copy.go}
            disabled={!options}
            onClick={() => choose(active)}
          >
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>

        {showList ? (
          <ul
            id={listId}
            role="listbox"
            aria-label={copy.label}
            className="hero-search__list"
            data-side={placement?.side}
            style={placement ? { maxHeight: placement.max } : undefined}
          >
            {hits.map((h, i) => {
              const Icon = ICON[h.kind];
              return (
                <li
                  key={h.id}
                  id={optionId(i)}
                  role="option"
                  aria-selected={i === active}
                  className="hero-search__opt"
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(i)}
                >
                  <span
                    className={cn(
                      "hero-search__icon",
                      h.kind === "city" && "hero-search__icon--city",
                    )}
                  >
                    <Icon className="size-3.5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="hero-search__opt-title">{h.title}</span>
                    {h.sub ? (
                      <span className="hero-search__opt-sub">{h.sub}</span>
                    ) : null}
                  </span>
                  <span className="hero-search__price">{price(h)}</span>
                </li>
              );
            })}
            <li
              id={optionId(hits.length)}
              role="option"
              aria-selected={active === hits.length}
              className="hero-search__opt hero-search__opt--ask"
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setActive(hits.length)}
              onClick={() => choose(hits.length)}
            >
              <span className="hero-search__icon">
                <Bot className="size-3.5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="hero-search__opt-title">
                  {copy.ask.replace("{q}", query.trim())}
                </span>
                {hits.length === 0 && index ? (
                  <span className="hero-search__opt-sub">{copy.none}</span>
                ) : null}
              </span>
              <span />
            </li>
          </ul>
        ) : null}
      </div>

      <div className="hero-search__chips">
        {copy.suggestions.map((s) => (
          <button
            key={s}
            type="button"
            className="hero-search__chip"
            onClick={() => {
              warm();
              setQuery(s);
              setActive(0);
              setOpen(true);
              inputRef.current?.focus();
            }}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
