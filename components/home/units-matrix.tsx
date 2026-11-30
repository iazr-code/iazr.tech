"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { Locale } from "@/lib/i18n/config";
import type { UnitMatrixView } from "@/lib/data/views";
import { Price } from "@/components/site/price";
import { UnitIcon } from "@/components/site/unit-icon";
import { UnitVisual } from "@/components/home/unit-visual";

export type MatrixLabels = { quick: string; key: string; all: string };

function QuickView({ unit, locale, labels, id }: { unit: UnitMatrixView; locale: Locale; labels: MatrixLabels; id?: string }) {
  return (
    <div id={id} className="matrix-panel__body">
      <p className="font-mono text-[13px] text-accent-text">{unit.code}</p>
      <h3 className="t-h3 mt-1">{unit.name}</h3>
      <p className="mt-2 text-[15px] text-muted-foreground">{unit.line}</p>
      <p className="t-label mt-6 text-muted-foreground">{labels.key}</p>
      <ul className="mt-2 grid gap-2">
        {unit.featured.map((s) => (
          <li key={s.id}>
            <Link href={s.href} className="matrix-service">
              <span className="font-medium leading-snug">{s.name}</span>
              <Price cop={s.cop} unit={s.unit} locale={locale} showUnit={false} className="shrink-0 text-[13px]" />
            </Link>
          </li>
        ))}
      </ul>
      <Link href={unit.href} className="btn btn--primary mt-6 w-full">
        {labels.all.replace("{n}", String(unit.count))}
        <ArrowUpRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

/**
 * The nine business units as a selectable matrix: each tile carries its code,
 * icon, a small schematic, one line and its entry price; choosing a tile opens
 * a quick view with three key services and the link to all of them (a side
 * panel on desktop, inline under the tile on phones).
 */
export function UnitsMatrix({ locale, units, labels }: { locale: Locale; units: UnitMatrixView[]; labels: MatrixLabels }) {
  const [active, setActive] = useState(units[0].id);
  const current = units.find((u) => u.id === active)!;
  return (
    <div className="matrix">
      <ul className="matrix__grid">
        {units.flatMap((u) => [
          <li key={u.id} className="flex">
            <button type="button" aria-pressed={u.id === active} aria-controls="matrix-panel" onClick={() => setActive(u.id)} className="matrix-tile">
              <span className="flex items-center justify-between gap-3">
                <span className="matrix-tile__icon">
                  <UnitIcon icon={u.icon} />
                </span>
                <span className="font-mono text-[13px] text-accent-text">{u.code}</span>
              </span>
              <UnitVisual icon={u.icon} className="matrix-tile__visual" />
              <span className="matrix-tile__name">{u.short}</span>
              <span className="matrix-tile__line">{u.line}</span>
              <span className="matrix-tile__foot">
                <Price cop={u.fromCop} unit={u.fromUnit} locale={locale} showUnit={false} className="text-[13px]" />
                <span className="matrix-tile__quick">{labels.quick}</span>
              </span>
            </button>
          </li>,
          // Phones and tablets: the quick view opens right under the chosen tile.
          u.id === active ? (
            <li key={`${u.id}-quick`} className="matrix-inline lg:hidden">
              <QuickView unit={u} locale={locale} labels={labels} />
            </li>
          ) : null,
        ])}
      </ul>
      <aside className="matrix-panel max-lg:hidden" aria-live="polite">
        <QuickView unit={current} locale={locale} labels={labels} id="matrix-panel" />
      </aside>
    </div>
  );
}
