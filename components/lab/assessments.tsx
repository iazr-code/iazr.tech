"use client";

import { useState } from "react";
import Link from "next/link";

import type { Locale } from "@/lib/i18n/config";
import type { ServiceView } from "@/lib/data/views";
import { ASSESSMENTS, LEVELS, SCALE, scoreAssessment, type AssessmentId } from "@/lib/lab/assessments";
import { cn } from "@/lib/utils";
import { ScoreRing } from "@/components/lab/score-ring";
import { ServiceTile } from "@/components/site/service-tile";

const T = {
  es: { tabs: "Evaluaciones", answered: "respondidas", result: "Resultado", level: "Nivel", advice: "Qué mejorar primero", allGood: "Buenas prácticas en todas las preguntas. Mantén la revisión periódica.", services: "Servicios relacionados", cta: "Solicitar diagnóstico", honest: "Resultado orientativo de una autoevaluación: no reemplaza un diagnóstico ni una auditoría.", reset: "Reiniciar" },
  en: { tabs: "Assessments", answered: "answered", result: "Result", level: "Level", advice: "What to improve first", allGood: "Good practice on every question. Keep reviewing it regularly.", services: "Related services", cta: "Request a diagnosis", honest: "An orientative result from a self-assessment: it does not replace a diagnosis or an audit.", reset: "Reset" },
};

/** Four self-assessments in tabs; each scores live as the visitor answers. */
export function Assessments({ locale, services }: { locale: Locale; services: ServiceView[] }) {
  const t = T[locale];
  const [active, setActive] = useState<AssessmentId>("madurez");
  const [answers, setAnswers] = useState<Record<AssessmentId, Record<string, number>>>({ madurez: {}, ia: {}, seguridad: {}, analitica: {} });
  const a = ASSESSMENTS.find((x) => x.id === active)!;
  const mine = answers[active];
  const answered = Object.keys(mine).length;
  const { score, level, advice } = scoreAssessment(a, mine);
  const complete = answered === a.questions.length;
  const byId = new Map(services.map((s) => [s.id, s]));

  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = ASSESSMENTS[(i + (e.key === "ArrowRight" ? 1 : ASSESSMENTS.length - 1)) % ASSESSMENTS.length];
    setActive(next.id);
    document.getElementById(`as-tab-${next.id}`)?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label={t.tabs} className="flex flex-wrap gap-2">
        {ASSESSMENTS.map((x, i) => (
          <button
            key={x.id}
            id={`as-tab-${x.id}`}
            type="button"
            role="tab"
            aria-selected={active === x.id}
            aria-controls="as-panel"
            tabIndex={active === x.id ? 0 : -1}
            onClick={() => setActive(x.id)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn("chip", active === x.id && "chip--on")}
          >
            {x.title[locale]}
          </button>
        ))}
      </div>

      <div id="as-panel" role="tabpanel" aria-labelledby={`as-tab-${active}`} className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-muted-foreground">{a.lead[locale]}</p>
          <ol className="mt-5 grid gap-5">
            {a.questions.map((q, qi) => (
              <li key={q.id}>
                <fieldset>
                  <legend className="font-medium">
                    {qi + 1}. {q.text[locale]}
                  </legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {SCALE.map((label, v) => (
                      <label key={v} className="choice !min-h-10 text-[14px]">
                        <input
                          type="radio"
                          name={`${a.id}-${q.id}`}
                          checked={mine[q.id] === v}
                          onChange={() => setAnswers((s) => ({ ...s, [active]: { ...s[active], [q.id]: v } }))}
                        />
                        <span>{label[locale]}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              </li>
            ))}
          </ol>
        </div>
        <aside className="lg:col-span-5">
          <div className="sheet-aside" aria-live="polite">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-[22px] font-medium tracking-[-0.02em]">{t.result}</h3>
              <span className="text-[13px] text-muted-foreground tabular-nums">
                {answered}/{a.questions.length} {t.answered}
              </span>
            </div>
            <div className="mt-5 flex items-center gap-5">
              <ScoreRing score={score} label={a.title[locale]} size={120} />
              <p>
                <span className="block text-[13px] text-muted-foreground">{t.level}</span>
                <span className="block font-display text-[24px] font-medium">{LEVELS[level][locale]}</span>
              </p>
            </div>
            {complete ? (
              <>
                <h4 className="t-label mt-6 text-muted-foreground">{t.advice}</h4>
                {advice.length ? (
                  <ul className="mt-2 grid gap-2 text-[15px]">
                    {advice.map((x) => (
                      <li key={x.es} className="flex gap-2">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--c-turquesa)]" aria-hidden="true" />
                        {x[locale]}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-[15px]">{t.allGood}</p>
                )}
                <h4 className="t-label mt-6 text-muted-foreground">{t.services}</h4>
                <ul className="mt-2 grid gap-2">
                  {a.serviceIds.map((id) => {
                    const s = byId.get(id);
                    return s ? (
                      <li key={id} className="flex">
                        <ServiceTile view={s} locale={locale} />
                      </li>
                    ) : null;
                  })}
                </ul>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link href={`/${locale}/diagnostico?servicio=${encodeURIComponent(a.serviceIds[0])}`} className="btn btn--primary">
                    {t.cta}
                  </Link>
                  <button type="button" className="btn btn--secondary" onClick={() => setAnswers((s) => ({ ...s, [active]: {} }))}>
                    {t.reset}
                  </button>
                </div>
              </>
            ) : null}
            <p className="mt-5 text-[13px] text-muted-foreground">{t.honest}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
