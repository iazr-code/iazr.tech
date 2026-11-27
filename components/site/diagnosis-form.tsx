"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { CheckCircle2, MessageCircle } from "lucide-react";

import type { Locale } from "@/lib/i18n/config";
import { submitDiagnosis } from "@/app/actions/diagnosis";
import { initialDiagnosisState } from "@/lib/diagnosis-state";
import { budgets, channels, clientTypes, timelines } from "@/lib/diagnosis-options";
import type { OptionGroup } from "@/lib/data/views";
import { siteConfig } from "@/lib/data/site";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { cn } from "@/lib/utils";

const field =
  "w-full min-h-12 rounded-[var(--r-sm)] border border-input bg-paper px-4 py-3 text-base text-foreground outline-none transition-colors duration-150 hover:border-[var(--line-strong)] focus-visible:border-foreground focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--c-turquesa)] aria-[invalid=true]:border-destructive";

/**
 * The structured diagnosis form. Validated on the server; the honeypot sits
 * outside the visual flow and is hidden from assistive technology. When no
 * email provider is configured, it says so and offers WhatsApp with the brief.
 */
export function DiagnosisForm({
  locale,
  groups,
  defaultService = "",
  defaultDescription = "",
}: {
  locale: Locale;
  /** The service choices (packages, then each unit), built on the server. */
  groups: OptionGroup[];
  defaultService?: string;
  defaultDescription?: string;
}) {
  const t = getSiteCopy(locale).diagnosis;
  const [state, action, pending] = useActionState(submitDiagnosis, initialDiagnosisState);
  // The brief for the WhatsApp hand-off, captured when the visitor submits.
  const [brief, setBrief] = useState("");
  const id = useId();
  const err = (name: string) => {
    const key = state.fieldErrors?.[name]?.[0];
    if (!key) return null;
    const msg = (t.errors as Record<string, string>)[key] ?? t.errors.required;
    return (
      <p id={`${id}-${name}-err`} className="mt-1.5 text-[14px] text-destructive">
        {msg}
      </p>
    );
  };
  // What the visitor submitted, restored after React resets the form on an error.
  const v = state.values ?? {};
  const inv = (name: string) => (state.fieldErrors?.[name] ? { "aria-invalid": true, "aria-describedby": `${id}-${name}-err` } : {});
  // Inputs follow their updated defaultValue through the reset; a mounted <select> does not,
  // so its submitted choice is put back once the reset has run (passive effects run after it).
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const form = formRef.current;
    if (!form || !state.values) return;
    for (const name of ["clientType", "service", "budget", "timeline"]) {
      const el = form.elements.namedItem(name);
      const value = state.values[name];
      if (el instanceof HTMLSelectElement && value) el.value = value;
    }
  }, [state]);

  if (state.status === "success") {
    return (
      <div role="status" className="form-done">
        <CheckCircle2 className="size-8 text-accent-text" aria-hidden="true" />
        {state.message === "sent" ? (
          <>
            <h3 className="font-display text-[24px] font-medium">{t.successTitle}</h3>
            <p className="text-muted-foreground">{t.successBody}</p>
          </>
        ) : (
          <>
            <h3 className="font-display text-[24px] font-medium">{t.pendingTitle}</h3>
            <p className="text-muted-foreground">{t.pendingBody}</p>
            <a href={`${siteConfig.socials.whatsapp}?text=${encodeURIComponent(brief.slice(0, 1500))}`} target="_blank" rel="noopener noreferrer" className="btn btn--primary">
              <MessageCircle className="size-4" aria-hidden="true" />
              {t.pendingCta}
            </a>
          </>
        )}
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      action={action}
      onSubmit={(e) => {
        const fd = new FormData(e.currentTarget);
        const v = (k: string) => String(fd.get(k) ?? "");
        setBrief(
          [
            `Hola IA-ZR, soy ${v("firstName")} ${v("lastName")}${v("company") ? ` (${v("company")})` : ""}.`,
            `Servicio: ${v("service")}. Presupuesto: ${v("budget")}. Plazo: ${v("timeline")}.`,
            v("description"),
          ].join(" ")
        );
      }}
      className="grid grid-cols-1 gap-5 sm:grid-cols-2"
    >
      <input type="hidden" name="locale" value={locale} />
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={`${id}-website`}>{t.honeypot}</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <label htmlFor={`${id}-firstName`} className="form-label">{t.firstName}</label>
        <input id={`${id}-firstName`} name="firstName" required minLength={2} maxLength={60} autoComplete="given-name" defaultValue={v.firstName ?? ""} className={field} {...inv("firstName")} />
        {err("firstName")}
      </div>
      <div>
        <label htmlFor={`${id}-lastName`} className="form-label">{t.lastName}</label>
        <input id={`${id}-lastName`} name="lastName" required minLength={2} maxLength={60} autoComplete="family-name" defaultValue={v.lastName ?? ""} className={field} {...inv("lastName")} />
        {err("lastName")}
      </div>
      <div>
        <label htmlFor={`${id}-email`} className="form-label">{t.email}</label>
        <input id={`${id}-email`} name="email" type="email" required maxLength={160} autoComplete="email" inputMode="email" defaultValue={v.email ?? ""} className={field} {...inv("email")} />
        {err("email")}
      </div>
      <div>
        <label htmlFor={`${id}-phone`} className="form-label">{t.phone}</label>
        <input id={`${id}-phone`} name="phone" type="tel" required maxLength={24} autoComplete="tel" inputMode="tel" placeholder="+57 300 000 0000" defaultValue={v.phone ?? ""} className={field} {...inv("phone")} />
        {err("phone")}
      </div>
      <div>
        <label htmlFor={`${id}-company`} className="form-label">
          {t.company} <span className="text-muted-foreground">{t.optional}</span>
        </label>
        <input id={`${id}-company`} name="company" maxLength={120} autoComplete="organization" defaultValue={v.company ?? ""} className={field} />
      </div>
      <div>
        <label htmlFor={`${id}-country`} className="form-label">
          {t.country} <span className="text-muted-foreground">{t.optional}</span>
        </label>
        <input id={`${id}-country`} name="country" maxLength={60} autoComplete="country-name" defaultValue={v.country ?? (locale === "es" ? "Colombia" : "")} className={field} />
      </div>
      <div>
        <label htmlFor={`${id}-clientType`} className="form-label">{t.clientType}</label>
        <select id={`${id}-clientType`} name="clientType" required defaultValue={v.clientType ?? ""} className={field} {...inv("clientType")}>
          <option value="" disabled>{t.select}</option>
          {clientTypes.map((c) => (
            <option key={c} value={c}>{t.clientTypes[c]}</option>
          ))}
        </select>
        {err("clientType")}
      </div>
      <div>
        <label htmlFor={`${id}-service`} className="form-label">{t.service}</label>
        <select id={`${id}-service`} name="service" required defaultValue={v.service ?? defaultService} className={field} {...inv("service")}>
          <option value="" disabled>{t.select}</option>
          <option value="iazr-control">IA-ZR Control</option>
          {groups.map((g) => (
            <optgroup key={g.label} label={g.label}>
              {g.options.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </optgroup>
          ))}
          <option value="otro">{locale === "es" ? "Aún no lo sé" : "Not sure yet"}</option>
        </select>
        {err("service")}
      </div>
      <div>
        <label htmlFor={`${id}-budget`} className="form-label">{t.budget}</label>
        <select id={`${id}-budget`} name="budget" required defaultValue={v.budget ?? ""} className={field} {...inv("budget")}>
          <option value="" disabled>{t.select}</option>
          {budgets.map((b) => (
            <option key={b} value={b}>{t.budgets[b]}</option>
          ))}
        </select>
        {err("budget")}
      </div>
      <div>
        <label htmlFor={`${id}-timeline`} className="form-label">{t.timeline}</label>
        <select id={`${id}-timeline`} name="timeline" required defaultValue={v.timeline ?? ""} className={field} {...inv("timeline")}>
          <option value="" disabled>{t.select}</option>
          {timelines.map((v) => (
            <option key={v} value={v}>{t.timelines[v]}</option>
          ))}
        </select>
        {err("timeline")}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${id}-description`} className="form-label">{t.description}</label>
        <textarea
          id={`${id}-description`}
          name="description"
          required
          minLength={20}
          maxLength={2000}
          rows={5}
          defaultValue={v.description ?? defaultDescription}
          placeholder={t.placeholderDescription}
          className={cn(field, "resize-y")}
          {...inv("description")}
        />
        {err("description")}
      </div>
      <fieldset className="sm:col-span-2">
        <legend className="form-label">{t.channel}</legend>
        <div className="flex flex-wrap gap-3">
          {channels.map((c, i) => (
            <label key={c} className="choice">
              <input type="radio" name="channel" value={c} defaultChecked={v.channel ? v.channel === c : i === 0} required />
              <span>{t.channels[c]}</span>
            </label>
          ))}
        </div>
        {err("channel")}
      </fieldset>
      <div className="sm:col-span-2">
        <label className="flex items-start gap-3 text-[15px]">
          <input type="checkbox" name="consent" required defaultChecked={v.consent === "on"} className="mt-1 size-5 shrink-0 accent-[var(--c-turquesa)]" {...inv("consent")} />
          <span>{t.consent}</span>
        </label>
        {err("consent")}
      </div>
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
        <button type="submit" disabled={pending} className="btn btn--primary disabled:opacity-60">
          {pending ? t.sending : t.submit}
        </button>
        <p className="text-[14px] text-muted-foreground">{t.privacy}</p>
      </div>
      {state.status === "error" && state.message ? (
        <p role="alert" className="text-destructive sm:col-span-2">
          {(t.errors as Record<string, string>)[state.message] ?? t.errors.invalid}
        </p>
      ) : null}
    </form>
  );
}
