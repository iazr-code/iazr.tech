"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, X } from "lucide-react";

import type { Locale } from "@/lib/i18n/config";
import type { BusinessUnitId } from "@/lib/types/iazr";
import type { ConstellationServiceView, ConstellationUnitView, ObjectiveView, PriceCadence } from "@/lib/data/views";
import { CENTER, MAP } from "@/lib/constellation";
import { formatPrice } from "@/lib/data/pricingCatalog";
import { useCurrency } from "@/lib/currency-store";
import { UnitIcon } from "@/components/site/unit-icon";
import { cn } from "@/lib/utils";

export type ConstellationCopy = {
  goals: string;
  intro: string;
  stats: string;
  count: string;
  matches: string;
  unitLink: string;
  clear: string;
  open: string;
  from: string;
  custom: string;
  perMonth: string;
  perHour: string;
  perUnit: string;
};

const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
const px = (x: number) => `${((x / MAP.width) * 100).toFixed(3)}%`;
const py = (y: number) => `${((y / MAP.height) * 100).toFixed(3)}%`;

type Located = ConstellationServiceView & { unit: ConstellationUnitView };

/**
 * The service map: the IA-ZR core, nine unit nodes and every service as a
 * satellite. Hovering or focusing a unit opens its arc and lists its services
 * beside the map (below it on phones); a second tap on a phone, a click or
 * Enter opens the unit. Objective chips light the units and services that
 * serve them. Satellites are pointer shortcuts; the list is the accessible path.
 */
export function ServiceConstellation({
  locale,
  units,
  objectives,
  copy,
}: {
  locale: Locale;
  units: ConstellationUnitView[];
  objectives: ObjectiveView[];
  copy: ConstellationCopy;
}) {
  const router = useRouter();
  const currency = useCurrency();
  const [active, setActive] = useState<BusinessUnitId | null>(null);
  const [goal, setGoal] = useState<string | null>(null);
  const [spot, setSpot] = useState<string | null>(null);
  const pointer = useRef("mouse");
  const wasActive = useRef(false);

  const located = new Map<string, Located>(units.flatMap((u) => u.services.map((s) => [s.id, { ...s, unit: u }] as const)));
  const goalView = objectives.find((o) => o.id === goal) ?? null;
  const focusUnit = units.find((u) => u.id === active) ?? null;
  const spotService = spot ? (located.get(spot) ?? null) : null;
  const total = units.reduce((n, u) => n + u.services.length, 0);

  const per = (p: PriceCadence) => (p === "month" ? copy.perMonth : p === "hour" ? copy.perHour : p === "unit" ? copy.perUnit : "");
  const price = (s: ConstellationServiceView) =>
    s.priceCop === null ? copy.custom : `${copy.from} ${formatPrice(s.priceCop, currency, locale)}${per(s.per) ? ` ${per(s.per)}` : ""}`;

  const pickGoal = (id: string) => {
    setGoal((g) => (g === id ? null : id));
    setActive(null);
    setSpot(null);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Escape" || (!goal && !active)) return;
    setGoal(null);
    setActive(null);
  };

  const status = focusUnit
    ? `${focusUnit.code} ${focusUnit.name}: ${fill(copy.count, { n: focusUnit.services.length })}`
    : goalView
      ? `${goalView.label}: ${fill(copy.matches, { n: goalView.services.length })}`
      : "";

  const row = (s: Located, showUnit: boolean) => (
    <li key={s.id}>
      <Link
        href={s.href}
        className={cn("cst-row", spot === s.id && "cst-row--on", goalView?.services.includes(s.id) && "cst-row--match")}
        onPointerEnter={() => setSpot(s.id)}
        onPointerLeave={() => setSpot(null)}
        onFocus={() => setSpot(s.id)}
        onBlur={() => setSpot(null)}
      >
        <span className="min-w-0">
          {showUnit ? <span className="cst-row__unit">{s.unit.code}</span> : null}
          <span className="cst-row__name">{s.name}</span>
        </span>
        <span className="cst-row__price">{price(s)}</span>
      </Link>
    </li>
  );

  return (
    <div className="cst" onKeyDown={onKeyDown}>
      <div className="cst__goals" role="group" aria-label={copy.goals}>
        <span className="cst__goals-label">{copy.goals}</span>
        <div className="cst__chips">
          {objectives.map((o) => (
            <button key={o.id} type="button" className={cn("cst-chip", goal === o.id && "cst-chip--on")} aria-pressed={goal === o.id} onClick={() => pickGoal(o.id)}>
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <div className="cst__body">
        <div className={cn("cst__map", goalView && "cst__map--goal")}>
          <svg viewBox={`0 0 ${MAP.width} ${MAP.height}`} className="cst__svg" aria-hidden="true">
            <g>
              {units.map((u, i) => (
                <line
                  key={u.id}
                  x1={CENTER.x}
                  y1={CENTER.y}
                  x2={u.x}
                  y2={u.y}
                  pathLength={1}
                  className={cn("cst-spoke", (active === u.id || goalView?.units.includes(u.id)) && "cst-spoke--on")}
                  style={{ "--i": i } as React.CSSProperties}
                />
              ))}
            </g>
            {focusUnit ? (
              <g key={focusUnit.id}>
                {focusUnit.services.map((s, j) => (
                  <line
                    key={s.id}
                    x1={focusUnit.x}
                    y1={focusUnit.y}
                    x2={s.x}
                    y2={s.y}
                    pathLength={1}
                    className={cn("cst-link", spot === s.id && "cst-link--on")}
                    style={{ "--j": j } as React.CSSProperties}
                  />
                ))}
              </g>
            ) : null}
            <g>
              {units.map((u, i) =>
                u.services.map((s) => (
                  <circle
                    key={s.id}
                    cx={s.x}
                    cy={s.y}
                    r={4}
                    className={cn(
                      "cst-sat",
                      active === u.id && "cst-sat--on",
                      goalView && (goalView.services.includes(s.id) ? "cst-sat--match" : "cst-sat--dim"),
                      spot === s.id && "cst-sat--spot",
                    )}
                    style={{ "--u": i } as React.CSSProperties}
                    onPointerEnter={() => {
                      setActive(u.id);
                      setSpot(s.id);
                    }}
                    onPointerLeave={() => setSpot(null)}
                    onClick={() => router.push(s.href)}
                  />
                )),
              )}
            </g>
          </svg>

          <span className="cst__core" aria-hidden="true">
            IA-ZR
          </span>

          {units.map((u, i) => (
            <span
              key={u.id}
              className={cn("cst-label", active === u.id && "cst-label--on")}
              data-anchor={u.label.anchor}
              style={{ left: px(u.label.x), top: py(u.label.y), "--i": i } as React.CSSProperties}
              aria-hidden="true"
            >
              {u.mapName}
            </span>
          ))}

          {units.map((u, i) => (
            <Link
              key={u.id}
              href={u.href}
              aria-label={fill(copy.open, { code: u.code, name: u.name })}
              data-cursor="open"
              className={cn("cst-node", active === u.id && "cst-node--on", goalView && (goalView.units.includes(u.id) ? "cst-node--match" : "cst-node--dim"))}
              style={{ left: px(u.x), top: py(u.y), "--i": i } as React.CSSProperties}
              onPointerDown={(e) => {
                pointer.current = e.pointerType;
                wasActive.current = active === u.id;
              }}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setActive(u.id);
              }}
              onFocus={() => setActive(u.id)}
              onClick={(e) => {
                // On touch, the first tap previews the unit and the second opens it. A keyboard click (detail 0) opens it.
                if (e.detail !== 0 && pointer.current !== "mouse" && !wasActive.current) {
                  e.preventDefault();
                  setActive(u.id);
                }
              }}
            >
              <UnitIcon icon={u.icon} className="cst-node__icon" />
              <span className="cst-node__code">{u.code}</span>
            </Link>
          ))}

          {spotService ? (
            <span
              className={cn("cst-tip", spotService.x < MAP.width * 0.22 && "cst-tip--start", spotService.x > MAP.width * 0.78 && "cst-tip--end")}
              style={{ left: px(spotService.x), top: py(spotService.y) }}
              aria-hidden="true"
            >
              <span className="cst-tip__name">{spotService.name}</span>
              <span className="cst-tip__price">{price(spotService)}</span>
            </span>
          ) : null}
        </div>

        <aside className="cst__panel">
          <p className="sr-only" aria-live="polite">
            {status}
          </p>
          {focusUnit ? (
            <>
              <div className="cst-panel__head">
                {goalView ? (
                  <button type="button" className="cst-panel__back" onClick={() => setActive(null)}>
                    <ArrowLeft className="size-3.5" aria-hidden="true" />
                    {goalView.label}
                  </button>
                ) : null}
                <p className="cst-panel__code">{focusUnit.code}</p>
                <h2 className="cst-panel__title">{focusUnit.name}</h2>
                <p className="cst-panel__sub">{fill(copy.count, { n: focusUnit.services.length })}</p>
              </div>
              <ul className="cst-panel__list">{focusUnit.services.map((s) => row({ ...s, unit: focusUnit }, false))}</ul>
              <Link href={focusUnit.href} className="link cst-panel__more">
                {copy.unitLink}
              </Link>
            </>
          ) : goalView ? (
            <>
              <div className="cst-panel__head">
                <h2 className="cst-panel__title">{goalView.label}</h2>
                <p className="cst-panel__sub">{fill(copy.matches, { n: goalView.services.length })}</p>
              </div>
              <ul className="cst-panel__list">
                {goalView.services.map((id) => {
                  const s = located.get(id);
                  return s ? row(s, true) : null;
                })}
              </ul>
              <button type="button" className="cst-panel__clear" onClick={() => setGoal(null)}>
                <X className="size-3.5" aria-hidden="true" />
                {copy.clear}
              </button>
            </>
          ) : (
            <div className="cst-panel__intro">
              <p className="cst-panel__lead">{copy.intro}</p>
              <p className="cst-panel__stats">{fill(copy.stats, { units: units.length, services: total })}</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
