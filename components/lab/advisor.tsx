"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";

import type { Locale } from "@/lib/i18n/config";
import type { ServiceView, UnitOption } from "@/lib/data/views";
import { ADVISOR_QUESTIONS, recommend, type AdvisorAnswers } from "@/lib/lab/advisor";
import { ServiceTile } from "@/components/site/service-tile";
import { UnitIcon } from "@/components/site/unit-icon";
import { Price } from "@/components/site/price";

const T = {
  es: { step: "Pregunta {n} de {total}", back: "Atrás", restart: "Empezar de nuevo", result: "Tu combinación recomendada", why: "Por qué", services: "Servicios sugeridos", control: "IA-ZR Control encaja con tu caso", controlBody: "Agente de IA en WhatsApp, agenda, CRM y NFC en un solo sistema.", controlCta: "Ver IA-ZR Control", plan: "Sin equipo técnico, te conviene un plan mensual", cta: "Solicitar diagnóstico con esta recomendación", quote: "Cotizar estos servicios", honest: "Recomendación orientativa calculada con reglas fijas en tu navegador; el diagnóstico la confirma." },
  en: { step: "Question {n} of {total}", back: "Back", restart: "Start again", result: "Your recommended combination", why: "Why", services: "Suggested services", control: "IA-ZR Control fits your case", controlBody: "WhatsApp AI agent, booking, CRM and NFC in a single system.", controlCta: "See IA-ZR Control", plan: "Without a technical team, a monthly plan suits you", cta: "Request a diagnosis with this recommendation", quote: "Quote these services", honest: "An orientative recommendation computed with fixed rules in your browser; the diagnosis confirms it." },
};

/** The six-question advisor: one question per step, then the top three units with reasons and services. */
export function Advisor({ locale, services, units, plans }: { locale: Locale; services: ServiceView[]; units: UnitOption[]; plans: Array<{ id: string; name: string; cop: number }> }) {
  const t = T[locale];
  const [answers, setAnswers] = useState<Partial<AdvisorAnswers>>({});
  const [step, setStep] = useState(0);
  const total = ADVISOR_QUESTIONS.length;
  const done = step >= total;
  const q = ADVISOR_QUESTIONS[Math.min(step, total - 1)];

  const choose = (value: string) => {
    setAnswers((a) => ({ ...a, [q.id]: value }));
    setStep((s) => s + 1);
  };

  if (done) {
    const result = recommend(answers as AdvisorAnswers, services);
    const byId = new Map(services.map((s) => [s.id, s]));
    const plan = plans.find((p) => p.id === result.planId);
    const first = result.units[0]?.serviceIds[0] ?? "otro";
    return (
      <div aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="t-h3">{t.result}</h3>
          <button type="button" className="btn btn--secondary" onClick={() => { setAnswers({}); setStep(0); }}>
            <RotateCcw className="size-4" aria-hidden="true" />
            {t.restart}
          </button>
        </div>
        <ol className="mt-6 grid gap-4">
          {result.units.map((r, i) => {
            const u = units.find((x) => x.id === r.unitId)!;
            return (
              <li key={r.unitId} className="sheet-block">
                <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                  <div>
                    <p className="flex items-center gap-2 font-mono text-[13px] text-accent-text">
                      <span>0{i + 1}</span>
                      <UnitIcon icon={u.icon} className="size-4" />
                      {u.code}
                    </p>
                    <p className="mt-2 font-display text-[22px] font-medium leading-tight tracking-[-0.02em]">{u.name}</p>
                    <p className="t-label mt-4 text-muted-foreground">{t.why}</p>
                    <ul className="mt-2 grid gap-1.5 text-[15px]">
                      {r.reasons.map((reason) => (
                        <li key={reason.es} className="flex gap-2">
                          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--c-turquesa)]" aria-hidden="true" />
                          {reason[locale]}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="t-label text-muted-foreground">{t.services}</p>
                    <ul className="mt-2 grid gap-3 sm:grid-cols-2">
                      {r.serviceIds.map((id) => {
                        const s = byId.get(id);
                        return s ? (
                          <li key={id} className="flex">
                            <ServiceTile view={s} locale={locale} />
                          </li>
                        ) : null;
                      })}
                    </ul>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {result.control ? (
            <div className="sheet-block">
              <p className="font-medium">{t.control}</p>
              <p className="mt-1 text-[15px] text-muted-foreground">{t.controlBody}</p>
              <Link href={`/${locale}/soluciones/iazr-control`} className="link mt-3">
                {t.controlCta}
              </Link>
            </div>
          ) : null}
          {plan ? (
            <div className="sheet-block">
              <p className="font-medium">{t.plan}</p>
              <p className="mt-1 text-[15px]">
                {plan.name} · <Price cop={plan.cop} unit="Por mes" locale={locale} />
              </p>
            </div>
          ) : null}
        </div>
        <p className="mt-6 font-medium">{result.next[locale]}</p>
        <div className="btn-row btn-row--stack mt-4">
          <Link href={`/${locale}/diagnostico?servicio=${encodeURIComponent(first)}`} className="btn btn--primary">
            {t.cta}
          </Link>
          <a href="#cotizador" className="btn btn--secondary">
            {t.quote}
          </a>
        </div>
        <p className="mt-4 text-[14px] text-muted-foreground">{t.honest}</p>
      </div>
    );
  }

  return (
    <fieldset className="min-w-0">
      <legend className="w-full">
        <span className="flex items-center justify-between gap-4 text-[14px] text-muted-foreground">
          <span>{t.step.replace("{n}", String(step + 1)).replace("{total}", String(total))}</span>
          {step > 0 ? (
            <button type="button" className="link text-[14px]" onClick={() => setStep((s) => s - 1)}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              {t.back}
            </button>
          ) : null}
        </span>
        <span className="mt-3 block h-1 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--foreground)_10%,transparent)]" aria-hidden="true">
          <span className="block h-full rounded-full bg-[var(--c-turquesa)] transition-[width] duration-300" style={{ width: `${(step / total) * 100}%` }} />
        </span>
        <span className="t-h3 mt-6 block">{q.title[locale]}</span>
      </legend>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {q.options.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => choose(o.value)}
            aria-pressed={answers[q.id] === o.value}
            className="roi-option lift min-h-[64px] text-[16px] font-medium aria-pressed:border-[var(--foreground)]"
          >
            {o.label[locale]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
