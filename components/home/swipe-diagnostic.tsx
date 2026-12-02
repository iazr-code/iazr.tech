"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChartColumn, Check, Globe, MapPin, MessageCircle, RotateCcw, ShieldCheck, Undo2, Workflow, X } from "lucide-react";

import type { Locale } from "@/lib/i18n/config";
import type { DiagnosticQuestionView } from "@/lib/data/views";
import { formatPrice } from "@/lib/data/pricingCatalog";
import { useCurrency } from "@/lib/currency-store";
import { diagnose, diagnosticBrief, type Answer, type DiagnosticIcon } from "@/lib/diagnostic";

export type DiagnosticCopy = {
  yes: string;
  no: string;
  back: string;
  progress: string;
  hint: string;
  keys: string;
  resultTitle: string;
  maturity: string;
  allGood: string;
  whatsapp: string;
  diagnosis: string;
  restart: string;
  sheet: string;
  from: string;
  custom: string;
  perMonth: string;
};

const ICONS: Record<DiagnosticIcon, typeof Check> = {
  whatsapp: MessageCircle,
  map: MapPin,
  web: Globe,
  chart: ChartColumn,
  shield: ShieldCheck,
  flow: Workflow,
};

/** A drag past this distance answers. */
const COMMIT_DISTANCE = 110;
/** A flick answers even when short (px per ms, over at least 24px). */
const COMMIT_VELOCITY = 0.11;
/** The throw: the next card is promoted while this one leaves. */
const THROW_MS = 260;
const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";
const RADIUS = 46;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type Drag = { id: number; x0: number; y0: number; t0: number; dx: number };

/**
 * Diagnóstico express: six yes/no cards a MiPyme owner swipes in half a
 * minute (drag, flick, the two buttons or the arrow keys). The result is "Tu
 * ruta digital": an orientative maturity ring, the three solutions that close
 * the visitor's gaps with their real "desde" prices, and WhatsApp prefilled
 * with every answer. Reduced motion answers without the throw.
 */
export function SwipeDiagnostic({
  locale,
  questions,
  copy,
  whatsapp,
}: {
  locale: Locale;
  questions: DiagnosticQuestionView[];
  copy: DiagnosticCopy;
  whatsapp: string;
}) {
  const currency = useCurrency();
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState<Answer | null>(null);
  const [ringIn, setRingIn] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const yesMark = useRef<HTMLSpanElement>(null);
  const noMark = useRef<HTMLSpanElement>(null);
  const resultTitle = useRef<HTMLHeadingElement>(null);
  const drag = useRef<Drag | null>(null);
  const busy = useRef(false);
  const focusDeck = useRef(false);

  const total = questions.length;
  const done = step >= total;
  const current = questions[step];
  const result = diagnose(answers);
  const progress = copy.progress.replace("{n}", String(Math.min(step + 1, total))).replace("{total}", String(total));

  // The answering control is gone: the result takes focus, then its ring fills.
  useEffect(() => {
    if (!done) return;
    const active = document.activeElement;
    if (!active || active === document.body || root.current?.contains(active)) resultTitle.current?.focus({ preventScroll: true });
    const id = requestAnimationFrame(() => setRingIn(true));
    return () => cancelAnimationFrame(id);
  }, [done]);

  // Going back to the first card, or starting over, hands focus to the deck.
  useEffect(() => {
    if (!focusDeck.current) return;
    focusDeck.current = false;
    deck.current?.focus({ preventScroll: true });
  });

  const setMarks = (dx: number) => {
    if (yesMark.current) yesMark.current.style.opacity = String(Math.min(1, Math.max(0, dx / 90)));
    if (noMark.current) noMark.current.style.opacity = String(Math.min(1, Math.max(0, -dx / 90)));
  };

  const answer = (a: Answer) => {
    if (!current || busy.current) return;
    busy.current = true;
    const id = current.id;
    const settle = () => {
      busy.current = false;
      setLeaving(null);
      setAnswers((prev) => ({ ...prev, [id]: a }));
      setStep((s) => s + 1);
    };
    const el = card.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      settle();
      return;
    }
    const dir = a === "yes" ? 1 : -1;
    setLeaving(a);
    setMarks(dir * 120);
    el.style.transition = `transform 300ms ${EASE}, opacity ${THROW_MS}ms linear`;
    el.style.transform = `translate(${dir * 125}%, -4%) rotate(${dir * 16}deg)`;
    el.style.opacity = "0";
    window.setTimeout(settle, THROW_MS);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (busy.current || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.style.transition = "none";
    drag.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), dx: 0 };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    d.dx = e.clientX - d.x0;
    const dy = (e.clientY - d.y0) * 0.15;
    e.currentTarget.style.transform = `translate(${d.dx}px, ${dy}px) rotate(${d.dx * 0.05}deg)`;
    setMarks(d.dx);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    const distance = Math.abs(d.dx);
    const velocity = distance / Math.max(1, performance.now() - d.t0);
    if (distance > COMMIT_DISTANCE || (velocity > COMMIT_VELOCITY && distance > 24)) {
      answer(d.dx > 0 ? "yes" : "no");
      return;
    }
    // Not far enough: the card springs back.
    const el = e.currentTarget;
    el.style.transition = `transform 420ms ${EASE}`;
    el.style.transform = "";
    setMarks(0);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    answer(e.key === "ArrowRight" ? "yes" : "no");
  };

  const back = () => {
    if (step === 0 || busy.current) return;
    const previous = questions[step - 1];
    setAnswers((prev) => {
      const rest = { ...prev };
      delete rest[previous.id];
      return rest;
    });
    if (step === 1) focusDeck.current = true;
    setStep(step - 1);
  };

  const restart = () => {
    focusDeck.current = true;
    setRingIn(false);
    setAnswers({});
    setStep(0);
  };

  const price = (q: DiagnosticQuestionView) =>
    q.priceCop === null ? copy.custom : `${copy.from} ${formatPrice(q.priceCop, currency, locale)}${q.monthly ? ` ${copy.perMonth}` : ""}`;

  const route = result.top.map((t) => questions.find((q) => q.id === t.id)).filter((q): q is DiagnosticQuestionView => Boolean(q));
  const brief = done ? diagnosticBrief(answers, locale) : "";
  const CardIcon = current ? ICONS[current.icon] : Check;

  return (
    <div ref={root}>
      <p className="sr-only" aria-live="polite">
        {done ? "" : `${progress}. ${current.question}`}
      </p>

      {done ? (
        <div className="diag-result">
          <div className="diag-ring" aria-hidden="true">
            <div className="diag-ring__dial">
              <svg viewBox="0 0 120 120">
                <circle cx="60" cy="60" r={RADIUS} className="diag-ring__track" />
                {result.maturity > 0 ? (
                  <circle
                    cx="60"
                    cy="60"
                    r={RADIUS}
                    className="diag-ring__value"
                    strokeDasharray={CIRCUMFERENCE}
                    strokeDashoffset={ringIn ? CIRCUMFERENCE * (1 - result.maturity / 100) : CIRCUMFERENCE}
                  />
                ) : null}
              </svg>
              <span className="diag-ring__num">{result.maturity}%</span>
            </div>
            <p className="diag-ring__cap">{copy.maturity}</p>
          </div>

          <div className="min-w-0">
            <h3 ref={resultTitle} tabIndex={-1} className="t-h3 outline-none">
              {copy.resultTitle}
            </h3>
            <p className="sr-only">{`${copy.maturity}: ${result.maturity}%`}</p>
            {route.length === 0 ? <p className="mt-3 max-w-[46ch] text-muted-foreground">{copy.allGood}</p> : null}
            {route.length > 0 ? (
              <ol className="diag-route">
                {route.map((q, i) => {
                  const Icon = ICONS[q.icon];
                  return (
                    <li key={q.id} className="diag-route__item" style={{ "--i": i } as React.CSSProperties}>
                      <span className="diag-route__icon">
                        <Icon className="size-[18px]" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-medium leading-snug">{q.label}</span>
                        <span className="block text-[13px] text-muted-foreground">{price(q)}</span>
                      </span>
                      <Link href={q.href} className="link whitespace-nowrap text-[13px]">
                        {copy.sheet}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            ) : null}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a href={`${whatsapp}?text=${encodeURIComponent(brief)}`} target="_blank" rel="noopener noreferrer" className="btn btn--primary">
                <MessageCircle className="size-4" aria-hidden="true" />
                {copy.whatsapp}
              </a>
              <Link href={`/${locale}/diagnostico?servicio=otro&brief=${encodeURIComponent(brief)}`} className="btn btn--secondary">
                {copy.diagnosis}
              </Link>
              <button type="button" className="diag-restart" onClick={restart}>
                <RotateCcw className="size-4" aria-hidden="true" />
                {copy.restart}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="diag" onKeyDown={onKeyDown}>
          <div ref={deck} className="diag-deck" role="group" aria-label={copy.keys} tabIndex={0} data-leaving={leaving ?? undefined}>
            {questions.slice(step + 1, step + 3).map((q, i) => (
              <div key={q.id} className={`diag-card diag-card--under diag-card--d${i + 1}`} aria-hidden="true" />
            ))}
            <div
              key={current.id}
              ref={card}
              className="diag-card diag-card--top"
              data-cursor="drag"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            >
              <span ref={yesMark} className="diag-mark diag-mark--yes" aria-hidden="true">
                {copy.yes}
              </span>
              <span ref={noMark} className="diag-mark diag-mark--no" aria-hidden="true">
                {copy.no}
              </span>
              <div className="diag-card__body">
                <div className="diag-card__head">
                  <span className="diag-card__icon">
                    <CardIcon className="size-6" aria-hidden="true" />
                  </span>
                  <span className="diag-card__step" aria-hidden="true">
                    {progress}
                  </span>
                </div>
                <h3 className="diag-card__q">{current.question}</h3>
              </div>
            </div>
          </div>

          <div className="diag-actions">
            <button type="button" className="diag-btn diag-btn--no" onClick={() => answer("no")}>
              <X className="size-5" aria-hidden="true" />
              {copy.no}
            </button>
            <button type="button" className="diag-btn diag-btn--yes" onClick={() => answer("yes")}>
              <Check className="size-5" aria-hidden="true" />
              {copy.yes}
            </button>
          </div>

          <div className="diag-foot">
            <span className="diag-dots" aria-hidden="true">
              {questions.map((q, i) => (
                <span key={q.id} className="diag-dot" data-state={i < step ? "done" : i === step ? "now" : "next"} />
              ))}
            </span>
            {step > 0 ? (
              <button type="button" className="diag-back" onClick={back}>
                <Undo2 className="size-3.5" aria-hidden="true" />
                {copy.back}
              </button>
            ) : (
              <span className="diag-hint">{copy.hint}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
